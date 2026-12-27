import { HttpException, Logger } from '@nestjs/common';
import type { RedisService } from '../../../common/services/redis.service';
import { resetDigest } from './password-reset';

const WINDOW_SECONDS = 900;
/** Failures allowed per window. */
const PER_ADDRESS_AND_IP = 5;
const PER_IP = 30;
const PER_ADDRESS = 50;
const key = (kind: string, value: string) =>
  `auth-login:${kind}:${resetDigest(value)}`;
// Count before the password is checked so parallel guesses cannot slip through.
const RESERVE = `
for i, k in ipairs(KEYS) do
  if tonumber(redis.call('GET', k) or '0') >= tonumber(ARGV[i]) then
    return redis.call('TTL', k)
  end
end
for _, k in ipairs(KEYS) do
  if redis.call('INCR', k) == 1 then redis.call('EXPIRE', k, ARGV[#ARGV]) end
end
return 0`;
// A correct password clears its own counter and returns the shared slots.
const SUCCEEDED = `
redis.call('DEL', KEYS[1])
for i = 2, #KEYS do
  if tonumber(redis.call('GET', KEYS[i]) or '0') > 0 then
    redis.call('DECR', KEYS[i])
  end
end
return 0`;

/**
 * Failed sign-in limits. If Redis is unavailable sign-in keeps working without
 * them, so a cache outage does not lock every user out.
 */
export class LoginAttempts {
  private readonly logger = new Logger(LoginAttempts.name);

  constructor(private readonly redis: RedisService) {}

  /**
   * `limitAddress` is off for shared demo accounts, so that wrong guesses from
   * elsewhere cannot lock visitors out of them.
   */
  async reserve(
    email: string,
    ip: string,
    limitAddress: boolean,
  ): Promise<void> {
    const limits = [PER_ADDRESS_AND_IP, PER_IP];
    if (limitAddress) limits.push(PER_ADDRESS);
    const retryAfter = Number(
      await this.run(RESERVE, this.keys(email, ip, limitAddress), [
        ...limits.map(String),
        String(WINDOW_SECONDS),
      ]),
    );
    if (retryAfter > 0)
      throw new HttpException(
        {
          code: 'LOGIN_RATE_LIMITED',
          message: `Too many failed sign-in attempts. Try again in ${Math.ceil(retryAfter / 60)} minutes.`,
          retryAfter,
        },
        429,
      );
  }

  async succeeded(
    email: string,
    ip: string,
    limitAddress: boolean,
  ): Promise<void> {
    await this.run(SUCCEEDED, this.keys(email, ip, limitAddress), []);
  }

  private keys(email: string, ip: string, limitAddress: boolean): string[] {
    const keys = [key('pair', `${email}|${ip}`), key('ip', ip)];
    if (limitAddress) keys.push(key('address', email));
    return keys;
  }

  private async run(
    script: string,
    keys: string[],
    args: string[],
  ): Promise<unknown> {
    try {
      return await this.redis.resetScript(script, keys, args);
    } catch {
      this.logger.warn('Sign-in limits unavailable; continuing without them.');
      return 0;
    }
  }
}
