import type { RateLimitResult } from "./rate-limit";

export function rateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.floor(result.resetAt.getTime() / 1000)),
    ...(result.allowed ? {} : { "Retry-After": "60" }),
  };
}
