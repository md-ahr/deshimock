# Task 28: Cloudflare Workers Optimization

## Status

✅ **Done**

## Goal

Optimize for Cloudflare Workers runtime limits.

## Context & Relevant Files

- `wrangler.jsonc` - Workers config
- `.cursor/rules/cloudflare.mdc` - Workers rules
- `docs/PRODUCTION_PLAN.md` - Phase 6.1

## Dependencies

- Task 16 (Turnstile) should be complete
- Task 27 (migration workflow) should be complete

## Step-by-Step Scope

1. Review `wrangler.jsonc`:
   ```json
   {
     "compatibility_date": "2024-01-01",
     "main": ".open-next/worker.js",
     "limits": {
       "cpu_ms": 30000
     }
   }
   ```

2. Create `src/performance/timing.ts`:
   ```typescript
   export function withTimeout<T>(
     promise: Promise<T>,
     timeoutMs: number,
     message: string
   ): Promise<T> {
     return Promise.race([
       promise,
       new Promise<never>((_, reject) =>
         setTimeout(() => reject(new Error(message)), timeoutMs)
       ),
     ]);
   }
   
   export function measureDuration<T>(
     fn: () => Promise<T>
   ): Promise<[T, number]> {
     const start = performance.now();
     return fn().then(result => [result, performance.now() - start]);
   }
   ```

3. Update `src/generate/run.ts`:
   - Add overall generation timeout (25s)
   - Log duration per phase

4. Optimize memory usage:
   - Stream large exports instead of buffering
   - Clear intermediate data after use

5. Create `src/export/streaming.ts`:
   ```typescript
   export function* streamSqlInserts(ir: SchemaIr, rows: RowSet): Generator<string> {
     for (const table of ir.tables) {
       const tableRows = rows[table.name] || [];
       for (const row of tableRows) {
         yield formatInsertRow(table, row) + ';\n';
       }
     }
   }
   ```

6. Write benchmark test:
   ```typescript
   test('10k rows generates in under 5s', async () => {
     const start = performance.now();
     await generateRun({ source: testSchema, rowsPerTable: 10000 });
     expect(performance.now() - start).toBeLessThan(5000);
   });
   ```

## Explicitly Out of Scope

- Do NOT change Workers plan
- Do NOT add request streaming
- Do NOT implement chunked responses

## Acceptance Criteria

- [ ] Generation completes in <25s CPU time
- [ ] Memory stays under 128 MB
- [ ] Large exports use streaming
- [ ] Timeout errors are graceful

## Verification Commands

```bash
pnpm test -- src/performance/
pnpm test -- --grep "10k rows"
pnpm preview # Test locally with Workers runtime
```

## Agent Prompt

```
Complete task 28-workers-limits from docs/tasks/.

Goal: Optimize for Cloudflare Workers runtime limits.

Read .cursor/rules/cloudflare.mdc for constraints.

Create:
1. src/performance/timing.ts - timeout and measurement helpers
2. src/export/streaming.ts - streaming export generators
3. Update src/generate/run.ts - add timeout
4. Benchmark test for 10k rows

Limits:
- CPU time: 30s max
- Memory: 128 MB
- Target: 10k rows in <5s

Follow deshimock-tdd: write benchmark test first.
```
