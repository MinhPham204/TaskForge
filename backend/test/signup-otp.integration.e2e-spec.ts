import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { RedisService } from '../src/common/services/redis.service';
import { SignupOtpChallenges } from '../src/modules/onboarding/application/signup-otp';

describe('Signup OTP limits (Redis)', () => {
  let client: Redis;
  let challenges: SignupOtpChallenges;
  const address = () => `${randomUUID()}@example.test`;
  const wrong = (otp: string) => (otp === '100000' ? '100001' : '100000');

  beforeAll(() => {
    client = new Redis(process.env.REDIS_URL as string);
    challenges = new SignupOtpChallenges(
      new RedisService(client),
      'test-secret',
    );
  });

  afterAll(async () => {
    await client.quit();
  });

  it('accepts the right code once', async () => {
    const email = address();
    const otp = await challenges.create(email);

    await expect(
      challenges.consume(email, otp, randomUUID()),
    ).resolves.toBeUndefined();
    await expect(
      challenges.consume(email, otp, randomUUID()),
    ).rejects.toThrow('expired or was not found');
  });

  it('discards the code after five wrong guesses, even in parallel', async () => {
    const email = address();
    const ip = randomUUID();
    const otp = await challenges.create(email);

    await Promise.all(
      Array.from({ length: 5 }, () =>
        expect(challenges.consume(email, wrong(otp), ip)).rejects.toThrow(
          'Invalid OTP',
        ),
      ),
    );
    await expect(challenges.consume(email, otp, ip)).rejects.toThrow(
      'expired or was not found',
    );
  });

  it('makes the same address wait before another code', async () => {
    const email = address();
    await challenges.reserve(email, randomUUID());

    await expect(
      challenges.reserve(email, randomUUID()),
    ).rejects.toMatchObject({ status: 429 });
  });

  it('caps sends from one IP across addresses', async () => {
    const ip = randomUUID();
    for (let i = 0; i < 20; i++) await challenges.reserve(address(), ip);

    await expect(challenges.reserve(address(), ip)).rejects.toMatchObject({
      status: 429,
    });
  });
});
