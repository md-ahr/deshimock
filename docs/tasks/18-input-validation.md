# Task 18: Input Validation Hardening

## Status

✅ **Done**

## Goal

Strengthen input validation for schema parsing and generation requests.

## Context & Relevant Files

- `src/schema/validate-paste.ts` - Current validation
- `src/schema/parse-sql.ts` - SQL parsing
- `src/config/limits.ts` - Limits configuration
- `docs/PRODUCTION_PLAN.md` - Phase 3.2

## Dependencies

- Task 17 (secrets audit) should be complete

## Step-by-Step Scope

1. Update `src/config/limits.ts`:
   ```typescript
   export const validationLimits = {
     maxSchemaBytes: 100 * 1024,
     maxTables: 20,         // Increased from 8
     maxColumnsPerTable: 50,
     maxRowsPerRequest: 10000,
     parseTimeoutMs: 5000,
     maxRequestBodyBytes: 1024 * 1024, // 1 MB
   } as const;
   ```

2. Update `src/schema/validate-paste.ts`:
   ```typescript
   export function validateSchema(source: string): ValidationResult {
     // Check byte size
     if (Buffer.byteLength(source) > validationLimits.maxSchemaBytes) {
       return { ok: false, message: copy.pasteTooLarge };
     }
     
     // Count tables
     const tableCount = countTables(source);
     if (tableCount > validationLimits.maxTables) {
       return { ok: false, message: `Maximum ${validationLimits.maxTables} tables allowed` };
     }
     
     // Check for dangerous patterns
     if (containsDangerousPatterns(source)) {
       return { ok: false, message: 'Schema contains disallowed patterns' };
     }
     
     return { ok: true };
   }
   
   function containsDangerousPatterns(source: string): boolean {
     const patterns = [
       /;\s*drop\s+/i,
       /;\s*delete\s+/i,
       /;\s*truncate\s+/i,
       /;\s*update\s+/i,
       /;\s*insert\s+/i,
       /;\s*exec\s*\(/i,
     ];
     return patterns.some(p => p.test(source));
   }
   ```

3. Update `src/schema/parse-sql.ts`:
   - Add parsing timeout
   - Limit columns per table
   - Sanitize table/column names for export

4. Create `src/export/sanitize.ts`:
   ```typescript
   export function sanitizeIdentifier(name: string): string {
     // Quote identifiers for safe SQL export
     return `"${name.replace(/"/g, '""')}"`;
   }
   ```

5. Write tests in `src/schema/validate-paste.test.ts`:
   - Test dangerous pattern rejection
   - Test column count limits
   - Test timeout behavior

## Explicitly Out of Scope

- Do NOT modify auth flow
- Do NOT add input sanitization for display
- Do NOT change export formats

## Acceptance Criteria

- [x] Dangerous SQL patterns rejected
- [x] Column count limited per table
- [x] Parsing has timeout protection
- [x] Identifiers quoted in SQL export
- [x] Clear error messages for validation failures

## Verification Commands

```bash
pnpm test -- src/schema/validate-paste.test.ts
pnpm test
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 18-input-validation from docs/tasks/.

Goal: Harden input validation for schema parsing.

Updates:
1. src/config/limits.ts - add complexity limits
2. src/schema/validate-paste.ts - add pattern checks
3. src/schema/parse-sql.ts - add timeout, column limits
4. src/export/sanitize.ts - quote identifiers

Reject dangerous patterns:
- DROP, DELETE, TRUNCATE, UPDATE, INSERT, EXEC

Follow deshimock-tdd: write failing tests first.
```
