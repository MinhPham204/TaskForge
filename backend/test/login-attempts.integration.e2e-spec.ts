import { randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { RedisService } from '../src/common/services/redis.service';
import { LoginAttempts } from '../src/modules/onboarding/application/login-attempts';

describe('Sign-in limits (Redis)', () => {
  let client: Redis;
  let attempts: LoginAttempts;
  const address = () => `${randomUUID()}@example.test`;
  const fail = async (email: string, ip: string, times: number) => {
    for (let i = 0; i < times; i++) await attempts.reserve(email, ip, true);
  };
  const blocked = { status: 429 };

  beforeAll(() => {
    client = new Redis(process.env.REDIS_URL as string);
    attempts = new LoginAttempts(new RedisService(client));
  });

  afterAll(async () => {
    await client.quit();
  });

  it('blocks one address from one IP after five failures, even in parallel', async () => {
    const email = address();
    const ip = randomUUID();
    const results = await Promise.allSettled(
      Array.from({ length: 8 }, () => attempts.reserve(email, ip, true)),
    );

    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(5);
    await expect(
      attempts.reserve(email, randomUUID(), true),
    ).resolves.toBeUndefined();
  });

  it('starts over after a correct password', async () => {
    const email = address();
    const ip = randomUUID();
    await fail(email, ip, 5);
    await attempts.succeeded(email, ip, true);

    await expect(fail(email, ip, 5)).resolves.toBeUndefined();
  });

  it('caps failures from one IP across addresses', async () => {
    const ip = randomUUID();
    for (let i = 0; i < 30; i++) await fail(address(), ip, 1);

    await expect(fail(address(), ip, 1)).rejects.toMatchObject(blocked);
  });

  it('caps failures against one address across IPs, except shared accounts', async () => {
    const email = address();
    for (let i = 0; i < 50; i++) await fail(email, randomUUID(), 1);

    await expect(fail(email, randomUUID(), 1)).rejects.toMatchObject(blocked);
    await expect(
      attempts.reserve(email, randomUUID(), false),
    ).resolves.toBeUndefined();
  });
});
