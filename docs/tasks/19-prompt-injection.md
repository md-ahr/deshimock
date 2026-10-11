# Task 19: Prompt Injection Protection

## Status

✅ **Done**

## Goal

Prevent prompt injection attacks via SQL/Prisma comments.

## Context & Relevant Files

- `src/schema/parse-sql.ts` - SQL parser
- `src/schema/parse-prisma.ts` - Prisma parser
- `src/semantics/classify-llm.ts` - LLM classification
- `docs/PRODUCTION_PLAN.md` - Phase 3.3

## Dependencies

- Task 18 (input validation) should be complete

## Step-by-Step Scope

1. Create `src/schema/strip-comments.ts`:
   ```typescript
   export function stripSqlComments(source: string): string {
     return source
       // Remove single-line comments
       .replace(/--.*$/gm, '')
       // Remove multi-line comments
       .replace(/\/\*[\s\S]*?\*\//g, '')
       // Remove inline comments after statements
       .replace(/\/\/.*$/gm, '');
   }
   
   export function stripPrismaComments(source: string): string {
     return source
       // Remove single-line comments
       .replace(/\/\/.*$/gm, '')
       // Remove doc comments
       .replace(/\/\/\/.*$/gm, '');
   }
   ```

2. Update `src/schema/parse-sql.ts`:
   - Call `stripSqlComments` before parsing
   - Log warning if comments were stripped

3. Update `src/schema/parse-prisma.ts`:
   - Call `stripPrismaComments` before parsing

4. Update `src/semantics/classify-llm.ts`:
   - Never include user text in system prompt
   - Send only column names, types, constraints
   - Validate output matches expected schema exactly

5. Create `src/semantics/validate-classification.ts`:
   ```typescript
   export function validateClassification(
     ir: SchemaIr,
     mappings: Map<string, Semantic>
   ): boolean {
     // Every column in IR should have a mapping
     // No extra mappings for non-existent columns
     for (const table of ir.tables) {
       for (const col of table.columns) {
         const key = `${table.name}.${col.name}`;
         if (!mappings.has(key)) return false;
       }
     }
     return true;
   }
   ```

6. Write tests:
   - Test comment stripping
   - Test injection attempts produce normal output

## Explicitly Out of Scope

- Do NOT add input sanitization for display
- Do NOT modify UI components
- Do NOT add logging for injection attempts

## Acceptance Criteria

- [x] Comments stripped from schema before LLM call
- [x] Only column metadata sent to LLM
- [x] Classification validated against IR
- [x] Injection attempts produce normal output

## Verification Commands

```bash
pnpm test -- src/schema/strip-comments.test.ts
pnpm test -- src/semantics/validate-classification.test.ts
pnpm test
pnpm typecheck
```

## Agent Prompt

```
Complete task 19-prompt-injection from docs/tasks/.

Goal: Prevent prompt injection via schema comments.

Create:
1. src/schema/strip-comments.ts - remove SQL/Prisma comments
2. Update parsers to strip comments first
3. src/semantics/validate-classification.ts - verify output matches IR

Never include user text in system prompt.
Only send: column names, types, constraints.

Follow deshimock-tdd: write failing tests first.
```
