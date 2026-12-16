interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
let lastSweep = 0;
const SWEEP_INTERVAL_MS = 60_000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
}

function sweepExpired(now: number, maxWindowMs = 24 * 60 * 60 * 1000): void {
  if (now - lastSweep < SWEEP_INTERVAL_MS && buckets.size < 500) return;
  lastSweep = now;
  const cutoff = now - maxWindowMs;
  for (const [key, entry] of buckets) {
    if (!entry.timestamps.some((t) => t > cutoff)) {
      buckets.delete(key);
    }
  }
}

export function peekRateLimit(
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
    return {
      allowed: false,
      remaining: 0,
      retryAfterMs: Math.max(1000, oldest + windowMs - now),
    };
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterMs: 0,
  };
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  sweepExpired(now);
  const peek = peekRateLimit(key, maxRequests, windowMs, now);
  if (!peek.allowed) {
    const existing = buckets.get(key);
    if (existing) {
      const cutoff = now - windowMs;
      buckets.set(key, {
        timestamps: existing.timestamps.filter((t) => t > cutoff),
      });
    }
    return peek;
  }

  const cutoff = now - windowMs;
  const existing = buckets.get(key);
  const recent = existing
    ? existing.timestamps.filter((t) => t > cutoff)
    : [];
  recent.push(now);
  buckets.set(key, { timestamps: recent });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - recent.length),
    retryAfterMs: 0,
  };
}

export function resetRateLimit(key: string): void {
  buckets.delete(key);
}

export function resetRateLimiter(): void {
  buckets.clear();
  lastSweep = 0;
}
