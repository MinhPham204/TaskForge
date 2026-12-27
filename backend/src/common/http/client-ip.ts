import { isIP } from 'node:net';

export interface ClientRequest {
  ip?: string;
  headers: Record<string, string | string[] | undefined>;
}

/**
 * The caller's address, used for rate limits.
 *
 * Behind a hosting proxy `request.ip` is the proxy. Set CLIENT_IP_HEADER only to
 * a header that the proxy overwrites on every request, otherwise callers could
 * choose their own address. On Northflank that is `x-envoy-external-address`.
 */
export function clientIp(request: ClientRequest): string {
  const name = process.env.CLIENT_IP_HEADER?.trim().toLowerCase();
  const value = name ? request.headers[name] : undefined;
  if (typeof value === 'string' && isIP(value)) return value;
  return request.ip ?? 'unknown';
}
