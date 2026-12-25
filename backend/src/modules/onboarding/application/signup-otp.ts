import { createHmac, randomInt } from 'node:crypto';
import {
  BadRequestException,
  HttpException,
  ServiceUnavailableException,
} from '@nestjs/common';
import type { RedisService } from '../../../common/services/redis.service';
import { LIMIT, resetDigest, SEND } from './password-reset';

const CODE_TTL_SECONDS = 300;
const key = (kind: string, value: string) =>
  `auth-signup:${kind}:${resetDigest(value)}`;
// Compare, count and consume atomically so parallel guesses cannot slip through.
const VERIFY = `
local raw = redis.call('GET', KEYS[1])
if not raw then return 'missing' end
local c = cjson.decode(raw)
if c.digest == ARGV[1] then redis.call('DEL', KEYS[1]); return 'ok' end
c.attempts = c.attempts + 1
if c.attempts >= 5 then redis.call('DEL', KEYS[1])
else redis.call('SET', KEYS[1], cjson.encode(c), 'KEEPTTL') end
return 'invalid'`;

/** Email verification codes for signup, limited the same way as password reset. */
export class SignupOtpChallenges {
  constructor(
    private readonly redis: RedisService,
    private readonly secret: string,
  ) {}

  /** Counts one send against the caller's IP and the address. */
  async reserve(email: string, ip: string): Promise<void> {
    this.limited(await this.run(LIMIT, [key('send-ip', ip)], ['20']));
    this.limited(
      await this.run(
        SEND,
        [key('cooldown', email), key('send-window', email)],
        [],
      ),
    );
  }

  async create(email: string): Promise<string> {
    const otp = randomInt(100000, 1000000).toString();
    await this.run(
      "return redis.call('SET', KEYS[1], ARGV[1], 'EX', ARGV[2])",
      [key('challenge', email)],
      [
        JSON.stringify({ digest: this.digest(email, otp), attempts: 0 }),
        String(CODE_TTL_SECONDS),
      ],
    );
    return otp;
  }

  async consume(email: string, otp: string, ip: string): Promise<void> {
    this.limited(await this.run(LIMIT, [key('verify-ip', ip)], ['30']));
    const result = await this.run(
      VERIFY,
      [key('challenge', email)],
      [this.digest(email, otp)],
    );
    if (result === 'missing')
      throw new BadRequestException('OTP has expired or was not found');
    if (result !== 'ok') throw new BadRequestException('Invalid OTP');
  }

  private digest(email: string, otp: string): string {
    return createHmac('sha256', this.secret)
      .update(`signup:${email}:${otp}`)
      .digest('hex');
  }

  private async run(
    script: string,
    keys: string[],
    args: string[],
  ): Promise<unknown> {
    try {
      return await this.redis.resetScript(script, keys, args);
    } catch {
      throw new ServiceUnavailableException(
        'Email verification is temporarily unavailable. Please try again later.',
      );
    }
  }

  private limited(wait: unknown): void {
    const retryAfter = Number(wait);
    if (retryAfter > 0)
      throw new HttpException(
        {
          code: 'SIGNUP_RATE_LIMITED',
          message: `Too many attempts. Please wait ${retryAfter} seconds and try again.`,
          retryAfter,
        },
        429,
      );
  }
}
