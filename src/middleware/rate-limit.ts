export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
};

export function createSlidingWindowLimiter(options: {
  windowMs: number;
  maxRequests: number;
}) {
  const windows = new Map<string, number[]>();

  return {
    check(key: string): RateLimitResult {
      const now = Date.now();
      const windowStart = now - options.windowMs;

      let timestamps = windows.get(key) ?? [];
      timestamps = timestamps.filter((t) => t > windowStart);

      const allowed = timestamps.length < options.maxRequests;
      if (allowed) {
        timestamps.push(now);
        windows.set(key, timestamps);
      }

      return {
        allowed,
        remaining: Math.max(0, options.maxRequests - timestamps.length),
        resetAt: new Date(windowStart + options.windowMs),
      };
    },
  };
}
