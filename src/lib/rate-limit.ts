import { isIP } from "node:net";

/**
 * Small in-memory rate limiter (fixed window).
 *
 * It protects a single running server instance (VPS, `next start`, Docker). On serverless hosting every
 * instance has its own memory, so use an external store (e.g. Upstash Redis) there for strict limits.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
const MAX_TRACKED = 10_000;
let nextPurge = 0;

export type RateLimitResult = { ok: boolean; retryAfterSeconds: number };

function purgeExpired(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

/** Counts one hit for `key`. Returns ok=false once more than `limit` hits happen inside `windowMs`. */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  if (now >= nextPurge) {
    purgeExpired(now);
    nextPurge = now + 10_000;
  }

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (!bucket && buckets.size >= MAX_TRACKED) {
      return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((nextPurge - now) / 1000)) };
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return { ok: false, retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)) };
  }
  return { ok: true, retryAfterSeconds: 0 };
}

/** Clears a key, e.g. after a successful login. */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/** Use only a header the deployment's trusted ingress overwrites for every request. */
export function getClientIp(headers: Headers): string {
  const name = process.env.TRUSTED_CLIENT_IP_HEADER?.trim().toLowerCase();
  const value = name && /^[a-z0-9-]+$/.test(name) ? headers.get(name)?.trim() : undefined;
  return value && isIP(value) ? value : "unknown";
}
