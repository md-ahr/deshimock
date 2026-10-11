# Task 15: Request Rate Limiting

## Status

✅ **Done**

## Goal

Implement request-level rate limiting to prevent abuse.

## Context & Relevant Files

- `wrangler.jsonc` - Cloudflare Workers config
- `app/api/generate/route.ts` - Main endpoint
- `docs/PRODUCTION_PLAN.md` - Phase 2.2

## Dependencies

- Task 14 (per-user quota) should be complete

## Step-by-Step Scope

1. Create `src/middleware/rate-limit.ts`:
   ```typescript
   export interface RateLimitResult {
     allowed: boolean;
     remaining: number;
     resetAt: Date;
   }
   
   export function createSlidingWindowLimiter(options: {
     windowMs: number;
     maxRequests: number;
   }) {
     const windows = new Map<string, number[]>();
     
     return {
       check(key: string): RateLimitResult {
         const now = Date.now();
         const windowStart = now - options.windowMs;
         
         let timestamps = windows.get(key) || [];
         timestamps = timestamps.filter(t => t > windowStart);
         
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
   ```

2. Create `src/middleware/rate-limit-headers.ts`:
   ```typescript
   export function rateLimitHeaders(result: RateLimitResult): HeadersInit {
     return {
       'X-RateLimit-Remaining': String(result.remaining),
       'X-RateLimit-Reset': String(Math.floor(result.resetAt.getTime() / 1000)),
       ...(result.allowed ? {} : { 'Retry-After': '60' }),
     };
   }
   ```

3. Update `app/api/generate/route.ts`:
   - Apply rate limit check before quota check
   - Use IP address as rate limit key
   - Return 429 with headers when limited

4. Define limits by endpoint:
   - `/api/generate`: 10 req/min per IP
   - `/api/auth/*`: 5 req/min per IP
   - `/api/*`: 60 req/min per IP

5. Write tests in `src/middleware/rate-limit.test.ts`:
   - Test allows requests under limit
   - Test blocks requests over limit
   - Test sliding window behavior

## Explicitly Out of Scope

- Do NOT add Turnstile (task 16)
- Do NOT add Cloudflare-level rules
- Do NOT modify other endpoints yet

## Acceptance Criteria

- [x] Rate limiter blocks excessive requests
- [x] 429 response includes Retry-After header
- [x] Rate limit headers on all responses
- [x] Tests verify sliding window behavior

## Verification Commands

```bash
pnpm test -- src/middleware/rate-limit.test.ts
pnpm test
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 15-rate-limiting from docs/tasks/.

Goal: Implement request-level rate limiting.

Limits:
- /api/generate: 10 req/min per IP
- /api/auth/*: 5 req/min per IP
- /api/*: 60 req/min per IP

Create:
1. src/middleware/rate-limit.ts - sliding window limiter
2. src/middleware/rate-limit-headers.ts - response headers
3. Update app/api/generate/route.ts

Return 429 with Retry-After when limited.

Follow deshimock-tdd: write tests first.
```
