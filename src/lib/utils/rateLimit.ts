// Lightweight, dependency-free rate limiter for the public POST /api/leads
// route. Good enough for a single-region Vercel deployment on the free
// tier. Two real limitations to know about:
//   1. It resets on every cold start / redeploy (in-memory only).
//   2. It's per-instance — if Vercel spins up multiple concurrent
//      instances under real traffic, each has its own counter.
// When you outgrow this, swap it for Upstash Redis (free tier: 10k
// commands/day) — the function signature below is intentionally the
// same shape `@upstash/ratelimit` uses, so the swap is a small diff.

const buckets = new Map<string, { count: number; resetAt: number }>();

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 5; // 5 submissions per IP per minute

export function checkRateLimit(identifier: string): {
  success: boolean;
  remaining: number;
} {
  const now = Date.now();
  const bucket = buckets.get(identifier);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { success: true, remaining: MAX_REQUESTS - 1 };
  }

  if (bucket.count >= MAX_REQUESTS) {
    return { success: false, remaining: 0 };
  }

  bucket.count += 1;
  return { success: true, remaining: MAX_REQUESTS - bucket.count };
}

// Periodically prevent unbounded map growth on long-lived instances.
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of buckets.entries()) {
      if (value.resetAt < now) buckets.delete(key);
    }
  }, WINDOW_MS).unref?.();
}
