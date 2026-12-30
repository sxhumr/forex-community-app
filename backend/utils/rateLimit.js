/**
 * Allows `max` calls per key in any `windowMs`. Counts live in this process, so
 * use utils/attempts.js for limits that must hold across every running copy.
 */
export function createRateLimit({ max, windowMs }) {
  const calls = new Map();

  const recent = (key, now) => (calls.get(key) ?? []).filter((time) => now - time < windowMs);

  return {
    /** @returns {boolean} whether this call is allowed */
    take(key, now = Date.now()) {
      const times = recent(key, now);
      const isAllowed = times.length < max;
      if (isAllowed) times.push(now);
      calls.set(key, times);
      return isAllowed;
    },
    /** Frees memory for keys with nothing left to count. */
    prune(now = Date.now()) {
      for (const key of calls.keys()) {
        if (recent(key, now).length === 0) calls.delete(key);
      }
    },
  };
}
