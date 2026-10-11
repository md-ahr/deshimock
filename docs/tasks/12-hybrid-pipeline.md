# Task 12: Integrate Hybrid Generation Pipeline

## Status

✅ **Done**

## Goal

Update the main generation pipeline to use semantic classification + deterministic generators.

## Context & Relevant Files

- `src/generate/run.ts` - Current generation orchestration
- `src/semantics/classify.ts` - Classification with caching (task 07)
- `src/generators/registry.ts` - Generator registry (task 11)
- `src/relations/keys.ts` - FK ordering and assignment

## Dependencies

- Task 07 (semantic cache) must be complete
- Task 11 (generator registry) must be complete

## Step-by-Step Scope

1. Update `src/generate/run.ts`:
   ```typescript
   import { classifySchema } from '@/semantics/classify';
   import { generateCell } from '@/generators/generate-row';
   import { orderTables, assignKeys } from '@/relations/keys';
   import { repairRow } from '@/locale/bd';
   
   export async function generateRun(input: {
     source: string;
     rowsPerTable: number;
     seed?: number;
   }): Promise<GenerateResult> {
     // 1. Parse schema
     const ir = parseSchema(input.source);
     
     // 2. Classify columns (cached)
     const semantics = await classifySchema(ir);
     
     // 3. Generate rows per table
     const seed = input.seed ?? Date.now();
     const rawRows: RowSet = {};
     
     for (const table of ir.tables) {
       rawRows[table.name] = Array.from({ length: input.rowsPerTable }, (_, i) => {
         const row: Row = {};
         for (const col of table.columns) {
           const semantic = semantics.get(`${table.name}.${col.name}`) || 'generic.text';
           row[col.name] = generateCell(col, semantic, i, seed);
         }
         return row;
       });
     }
     
     // 4. Assign PKs and FKs
     const withKeys = assignKeys(ir, rawRows);
     
     // 5. Repair BD locale values
     const repairedRows: RowSet = {};
     for (const [tableName, rows] of Object.entries(withKeys)) {
       const table = ir.tables.find(t => t.name === tableName)!;
       repairedRows[tableName] = rows.map(row => {
         const repaired: Row = {};
         for (const col of table.columns) {
           repaired[col.name] = repairRow(col.name, row[col.name], col.nullable);
         }
         return repaired;
       });
     }
     
     // 6. Export
     return {
       rows: repairedRows,
       sql: toSqlInserts(ir, repairedRows),
       json: toJsonExport(repairedRows),
       csv: toCsvByTable(repairedRows),
     };
   }
   ```

2. Add seed parameter to API:
   - Update `app/api/generate/route.ts` to accept optional seed
   - Default seed to current timestamp

3. Remove old LLM row generation:
   - Delete per-table LLM call code
   - Keep only semantic classification call

4. Update tests in `src/generate/run.test.ts`:
   - Test deterministic output with seed
   - Test >100 rows (no longer limited by LLM)
   - Test cache hit skips LLM

## Explicitly Out of Scope

- Do NOT change quota logic (tasks 13-14)
- Do NOT add analytics (task 21)
- Do NOT modify UI components
- Do NOT change export formats

## Acceptance Criteria

- [x] Generation uses semantic classification
- [x] Rows generated deterministically with seed
- [x] 10,000 rows generate in < 5 seconds
- [x] Same seed = identical output
- [x] All existing tests still pass

## Verification Commands

```bash
pnpm test -- src/generate/run.test.ts
pnpm test
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 12-hybrid-pipeline from docs/tasks/.

Goal: Update generation pipeline to use hybrid architecture.

Flow:
1. Parse schema → IR
2. Classify columns (semantic cache) → Semantic mappings
3. Generate rows (deterministic generators) → Raw rows
4. Assign PKs/FKs (relations/keys.ts) → With keys
5. Repair BD locale (locale/bd.ts) → Final rows
6. Export (SQL/JSON/CSV)

Key changes:
- Remove per-table LLM row generation
- Add optional seed parameter
- Support >100 rows (target: 10k in <5s)

Follow deshimock-tdd: update tests first.
```
