// A small in-memory limit on how often one visitor can trigger the paid photo check.
// It is best effort: each server instance keeps its own count, so it slows abuse down
// rather than stopping it. The spending cap on the API key is the hard stop.

export type RateLimiter = { allow: (key: string, now?: number) => boolean };

export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5000): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    allow(key, now = Date.now()) {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      // Keep memory bounded: drop the oldest visitors once there are too many.
      if (hits.size > maxKeys) {
        for (const k of hits.keys()) {
          hits.delete(k);
          if (hits.size <= maxKeys) break;
        }
      }
      return true;
    },
  };
}
