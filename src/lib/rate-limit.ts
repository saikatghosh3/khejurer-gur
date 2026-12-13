type Bucket = { count: number; resetAt: number };

declare global {
  // eslint-disable-next-line no-var
  var __ffRateBuckets: Map<string, Bucket> | undefined;
}

const buckets: Map<string, Bucket> =
  globalThis.__ffRateBuckets ?? new Map<string, Bucket>();
globalThis.__ffRateBuckets = buckets;

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (bucket.count >= limit) return false;

  bucket.count += 1;
  return true;
}
