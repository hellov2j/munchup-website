/** Fixed-window in-memory rate limiter keyed by IP + bucket. Swap for Redis when running more than one instance. */
export function createRateLimiter({ windowMs, max }: { windowMs: number; max: number }) {
  const hits = new Map<string, { count: number; reset: number }>();
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, windowMs);
  timer.unref();
  return {
    check(key: string): { ok: boolean; retryAfter: number } {
      const now = Date.now();
      const entry = hits.get(key);
      if (!entry || entry.reset <= now) {
        hits.set(key, { count: 1, reset: now + windowMs });
        return { ok: true, retryAfter: 0 };
      }
      entry.count += 1;
      return { ok: entry.count <= max, retryAfter: Math.ceil((entry.reset - now) / 1000) };
    },
  };
}
