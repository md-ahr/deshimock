# Task 06: LLM-Based Semantic Classification

## Status

✅ **Done**

## Goal

Implement LLM-based column classification for columns that heuristics cannot identify.

## Context & Relevant Files

- `src/llm/provider.ts` - LLM provider interface (task 03)
- `src/semantics/types.ts` - Semantic types (task 04)
- `src/semantics/heuristics.ts` - Heuristic classification (task 05)
- `.cursor/rules/llm.mdc` - LLM integration rules

## Dependencies

- Task 04 (semantic types) must be complete
- Task 05 (heuristics) must be complete

## Step-by-Step Scope

1. Create `src/semantics/classify-llm.ts`:
   ```typescript
   import type { LLMProvider } from '@/llm/provider';
   import type { SchemaIr, ColumnIr } from '@/schema/ir';
   import type { Semantic } from './types';
   import { ClassificationSchema } from './schema';
   
   export async function classifyWithLlm(
     provider: LLMProvider,
     columns: Array<{ table: string; column: ColumnIr }>
   ): Promise<Map<string, Semantic>> {
     // Build minimal prompt payload
     const payload = columns.map(c => ({
       table: c.table,
       column: c.column.name,
       type: c.column.dataType,
       nullable: c.column.nullable
     }));
     
     // Call provider
     const result = await provider.classifyColumns(payload);
     
     // Validate with Zod
     const parsed = ClassificationSchema.parse(result);
     
     return new Map(Object.entries(parsed.mappings));
   }
   ```

2. Update `src/llm/gemini-client.ts`:
   - Implement `classifyColumns` method
   - Build prompt: "Classify each column into exactly one semantic type"
   - Include SEMANTICS list in prompt
   - Use Zod schema for response validation
   - Return only column → semantic mappings

3. Create `src/semantics/classify.ts`:
   - Combine heuristics and LLM classification
   - First try heuristics for each column
   - Batch remaining columns for LLM call
   - Return complete classification

4. Write tests in `src/semantics/classify-llm.test.ts`:
   - Mock LLM provider
   - Test valid classification response
   - Test Zod validation failure
   - Test handling of unknown semantics

## Explicitly Out of Scope

- Do NOT implement caching yet (task 07)
- Do NOT modify generation pipeline
- Do NOT add retry logic beyond provider level
- Do NOT add cost tracking yet

## Acceptance Criteria

- [x] LLM prompt uses closed semantic enum
- [x] Response validated with Zod schema
- [x] Invalid responses throw clear errors
- [x] Heuristics are tried first
- [x] Only unclassified columns sent to LLM

## Verification Commands

```bash
pnpm test -- src/semantics/classify-llm.test.ts
pnpm test -- src/llm/
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 06-semantic-llm-classify from docs/tasks/.

Goal: Implement LLM-based semantic classification for unrecognized columns.

Read .cursor/rules/llm.mdc for:
- Closed semantic enum requirement
- Zod validation pattern
- Temperature 0 setting

Create:
1. src/semantics/classify-llm.ts - LLM classification function
2. Update src/llm/gemini-client.ts - implement classifyColumns
3. src/semantics/classify.ts - combine heuristics + LLM

The prompt should include the SEMANTICS list and ask for exact matches only.

Follow deshimock-tdd: write failing tests first with mocked provider.
```
