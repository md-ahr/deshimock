# Task 07: Schema Hash Caching for Classifications

## Status

✅ **Done**

## Goal

Cache semantic classifications by schema hash to avoid repeated LLM calls.

## Context & Relevant Files

- `src/semantics/classify.ts` - Classification logic (task 06)
- `.cursor/rules/llm.mdc` - Caching requirements
- `docs/ARCHITECTURE.md` - Caching strategy

## Dependencies

- Task 05 (heuristics) must be complete
- Task 06 (LLM classification) must be complete

## Step-by-Step Scope

1. Create `src/semantics/hash.ts`:
   ```typescript
   import type { SchemaIr } from '@/schema/ir';
   
   export function normalizeIr(ir: SchemaIr): string {
     // Sort tables by name
     // Sort columns within each table
     // Remove whitespace variations
     return JSON.stringify(sortedIr);
   }
   
   export async function computeSchemaHash(ir: SchemaIr): Promise<string> {
     const normalized = normalizeIr(ir);
     const encoder = new TextEncoder();
     const data = encoder.encode(normalized);
     const hashBuffer = await crypto.subtle.digest('SHA-256', data);
     const hashArray = Array.from(new Uint8Array(hashBuffer));
     return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
   }
   ```

2. Create `src/semantics/cache.ts`:
   ```typescript
   import type { Semantic } from './types';
   
   export interface SemanticCache {
     get(hash: string): Promise<Map<string, Semantic> | null>;
     set(hash: string, mappings: Map<string, Semantic>, ttl?: number): Promise<void>;
   }
   
   // In-memory cache for development
   export function createMemoryCache(): SemanticCache {
     const store = new Map<string, { mappings: Map<string, Semantic>; expires: number }>();
     return {
       async get(hash) {
         const entry = store.get(hash);
         if (!entry) return null;
         if (Date.now() > entry.expires) {
           store.delete(hash);
           return null;
         }
         return entry.mappings;
       },
       async set(hash, mappings, ttl = 7 * 24 * 60 * 60 * 1000) {
         store.set(hash, { mappings, expires: Date.now() + ttl });
       }
     };
   }
   ```

3. Update `src/semantics/classify.ts`:
   - Check cache before classification
   - Store result in cache after classification
   - Log cache hit/miss for debugging

4. Write tests in `src/semantics/cache.test.ts`:
   - Test hash consistency (same schema = same hash)
   - Test cache get/set
   - Test TTL expiration
   - Test cache hit skips LLM

## Explicitly Out of Scope

- Do NOT implement Supabase cache yet
- Do NOT implement Cloudflare KV cache yet
- Do NOT add analytics
- Do NOT modify generation pipeline

## Acceptance Criteria

- [x] Same schema produces same hash
- [x] Cache hit returns stored mappings
- [x] Cache miss triggers classification
- [x] TTL expiration works correctly
- [x] In-memory cache works for development

## Verification Commands

```bash
pnpm test -- src/semantics/cache.test.ts
pnpm test -- src/semantics/hash.test.ts
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 07-semantic-cache from docs/tasks/.

Goal: Cache semantic classifications by schema hash.

Read .cursor/rules/llm.mdc for caching pattern.

Create:
1. src/semantics/hash.ts - normalize IR and compute SHA-256 hash
2. src/semantics/cache.ts - SemanticCache interface and in-memory implementation
3. Update src/semantics/classify.ts - use cache

Target: 80%+ cache hit rate for returning users.

Follow deshimock-tdd: write failing tests first.
```
