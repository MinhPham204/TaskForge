import { clientIp } from './client-ip';

describe('clientIp', () => {
  const headers = { 'x-envoy-external-address': '203.0.113.7' };
  const original = process.env.CLIENT_IP_HEADER;

  afterEach(() => {
    if (original === undefined) delete process.env.CLIENT_IP_HEADER;
    else process.env.CLIENT_IP_HEADER = original;
  });

  it('ignores forwarding headers unless one is configured', () => {
    delete process.env.CLIENT_IP_HEADER;
    expect(clientIp({ ip: '10.0.0.1', headers })).toBe('10.0.0.1');
  });

  it('reads the configured proxy header', () => {
    process.env.CLIENT_IP_HEADER = 'X-Envoy-External-Address';
    expect(clientIp({ ip: '10.0.0.1', headers })).toBe('203.0.113.7');
  });

  it('falls back when the header is missing or not an address', () => {
    process.env.CLIENT_IP_HEADER = 'x-envoy-external-address';
    expect(clientIp({ ip: '10.0.0.1', headers: {} })).toBe('10.0.0.1');
    expect(
      clientIp({
        ip: '10.0.0.1',
        headers: { 'x-envoy-external-address': 'not-an-ip' },
      }),
    ).toBe('10.0.0.1');
  });
});
