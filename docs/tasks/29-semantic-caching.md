# Task 29: Cloudflare KV Semantic Cache

## Status

✅ **Done**

## Goal

Implement production semantic cache using Cloudflare KV.

## Context & Relevant Files

- `src/semantics/cache.ts` - In-memory cache (task 07)
- `wrangler.jsonc` - Workers config
- `docs/PRODUCTION_PLAN.md` - Phase 6.2

## Dependencies

- Task 28 (Workers limits) must be complete

## Step-by-Step Scope

1. Update `wrangler.jsonc`:
   ```json
   {
     "kv_namespaces": [
       {
         "binding": "SEMANTIC_CACHE",
         "id": "xxx",
         "preview_id": "xxx"
       }
     ]
   }
   ```

2. Create `src/semantics/kv-cache.ts`:
   ```typescript
   import type { Semantic } from './types';
   import type { SemanticCache } from './cache';
   
   interface KVNamespace {
     get(key: string): Promise<string | null>;
     put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
   }
   
   export function createKvCache(kv: KVNamespace): SemanticCache {
     return {
       async get(hash: string) {
         const value = await kv.get(`semantic:${hash}`);
         if (!value) return null;
         return new Map(JSON.parse(value));
       },
       
       async set(hash: string, mappings: Map<string, Semantic>, ttl = 7 * 24 * 60 * 60) {
         await kv.put(
           `semantic:${hash}`,
           JSON.stringify(Array.from(mappings.entries())),
           { expirationTtl: ttl }
         );
       },
     };
   }
   ```

3. Update `src/semantics/classify.ts`:
   - Accept cache as parameter
   - Use KV cache in production
   - Fall back to memory cache in dev

4. Track cache metrics:
   - Hit rate
   - Miss rate
   - TTL distribution

5. Write tests in `src/semantics/kv-cache.test.ts`:
   - Mock KV namespace
   - Test serialization/deserialization
   - Test TTL handling

## Explicitly Out of Scope

- Do NOT add cache invalidation API
- Do NOT add cache warming
- Do NOT persist to Supabase

## Acceptance Criteria

- [ ] KV cache stores semantic mappings
- [ ] 7-day TTL on cache entries
- [ ] Graceful fallback on KV errors
- [ ] Cache hit rate trackable

## Verification Commands

```bash
pnpm test -- src/semantics/kv-cache.test.ts
pnpm preview # Test with KV binding
```

## Agent Prompt

```
Complete task 29-semantic-caching from docs/tasks/.

Goal: Implement production semantic cache with Cloudflare KV.

Create:
1. Update wrangler.jsonc - add KV binding
2. src/semantics/kv-cache.ts - KV implementation
3. Update src/semantics/classify.ts - use KV in production

Cache entry format:
- Key: semantic:{hash}
- Value: JSON array of [column, semantic] pairs
- TTL: 7 days

Follow deshimock-tdd: write tests first with mocked KV.
```
