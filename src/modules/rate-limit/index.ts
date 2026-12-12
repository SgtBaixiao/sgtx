interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  const cutoff = now - windowMs;
  const existing = buckets.get(key);
  const recent = existing ? existing.timestamps.filter((t) => t > cutoff) : [];

  if (recent.length >= maxRequests) {
    const oldest = recent[0] ?? now;
    buckets.set(key, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: Math.max(1000, oldest + windowMs - now),
    };
  }

  recent.push(now);
  buckets.set(key, { timestamps: recent });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterMs: 0,
  };
}

export function resetRateLimiter(): void {
  buckets.clear();
}
