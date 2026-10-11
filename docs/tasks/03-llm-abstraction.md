# Task 03: LLM Provider Abstraction Layer

## Status

✅ **Done**

## Goal

Create a provider abstraction interface to decouple generation logic from specific LLM implementations.

## Context & Relevant Files

- `src/llm/gemini-client.ts` - Gemini client from task 01
- `.cursor/rules/llm.mdc` - LLM integration rules
- `docs/ARCHITECTURE.md` - Target architecture

## Dependencies

- Task 01 (Gemini provider) must be complete

## Step-by-Step Scope

1. Create `src/llm/provider.ts`:
   ```typescript
   import type { SchemaIr } from '@/schema/ir';
   
   export interface ColumnSemantics {
     column: string;
     semantic: Semantic;
   }
   
   export interface LLMProvider {
     classifyColumns(schema: SchemaIr): Promise<ColumnSemantics[]>;
   }
   ```

2. Create `src/llm/types.ts`:
   - Export common types used by providers
   - Include response shapes, error types

3. Update `src/llm/gemini-client.ts`:
   - Implement `LLMProvider` interface
   - Export as `GeminiProvider` class
   - Add `classifyColumns` method (stub for now, returns empty)

4. Create `src/llm/index.ts`:
   - Export provider interface
   - Export Gemini provider
   - Factory function: `createProvider(name: 'gemini'): LLMProvider`

5. Write tests in `src/llm/provider.test.ts`:
   - Test factory creates correct provider
   - Test provider implements interface

## Explicitly Out of Scope

- Do NOT implement actual classification logic yet (task 06)
- Do NOT add caching (task 07)
- Do NOT add multiple providers
- Do NOT modify generation pipeline

## Acceptance Criteria

- [x] `LLMProvider` interface defined
- [x] `GeminiProvider` implements interface
- [x] Factory function returns correct provider
- [x] All tests pass
- [x] TypeScript strict mode passes

## Verification Commands

```bash
pnpm test -- src/llm/
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 03-llm-abstraction from docs/tasks/.

Goal: Create LLM provider abstraction layer.

Read .cursor/rules/llm.mdc for integration patterns.

Create:
1. src/llm/provider.ts - LLMProvider interface with classifyColumns
2. src/llm/types.ts - shared types
3. Update src/llm/gemini-client.ts to implement interface
4. src/llm/index.ts - exports and factory

The classifyColumns method can return empty array for now.
Task 06 will implement the actual classification.

Follow deshimock-tdd: write tests first.
```
