import { ACCOUNT_ENTITLEMENTS, type AccountType } from "@/lib/pricing";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export function checkRateLimit(
  key: string,
  accountType: AccountType,
  limitOverride?: number,
): { allowed: boolean; retryAfter?: number } {
  const limit =
    limitOverride ?? ACCOUNT_ENTITLEMENTS[accountType].rateLimitPerMin;
  const now = Date.now();
  const windowMs = 60_000;

  let bucket = buckets.get(key);
  if (!bucket || now >= bucket.resetAt) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      retryAfter: Math.ceil((bucket.resetAt - now) / 1000),
    };
  }

  bucket.count += 1;
  return { allowed: true };
}
