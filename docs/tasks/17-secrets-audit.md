# Task 17: Secrets Audit

## Status

✅ **Done**

## Goal

Verify no secrets are exposed in client bundles or logs.

## Context & Relevant Files

- `src/config/env.ts` - Environment validation
- `src/config/redact.ts` - Log redaction
- `.env.example` - Documented variables
- `docs/PRODUCTION_PLAN.md` - Phase 3.1

## Dependencies

- Task 12 (hybrid pipeline) should be complete

## Step-by-Step Scope

1. Create `.cursor/hooks/check-secrets.mjs`:
   ```javascript
   import { readFileSync, readdirSync, statSync } from 'fs';
   import { join } from 'path';
   
   const PATTERNS = [
     /api[_-]?key/i,
     /secret[_-]?key/i,
     /password/i,
     /credential/i,
     /bearer/i,
   ];
   
   function scanFile(path) {
     if (!path.endsWith('.ts') && !path.endsWith('.tsx')) return [];
     const content = readFileSync(path, 'utf8');
     const issues = [];
     
     PATTERNS.forEach(pattern => {
       if (pattern.test(content) && !content.includes('// secret-ok')) {
         issues.push(`${path}: matches ${pattern}`);
       }
     });
     
     return issues;
   }
   
   // Scan src/ and app/
   ```

2. Update `src/config/redact.ts`:
   - Add `GEMINI_API_KEY` to redaction list
   - Add `TURNSTILE_SECRET_KEY` to redaction list

3. Create `src/security/no-execute.test.ts`:
   ```typescript
   import { readdirSync, readFileSync } from 'fs';
   
   describe('SQL execution prevention', () => {
     it('no source files import execute_sql', () => {
       // Scan all .ts files
       // Assert none contain 'execute_sql'
     });
   });
   ```

4. Audit all logging:
   - Grep for `console.log`, `console.error`
   - Verify all use redact()
   - Add redact wrapper where missing

5. Update `lefthook.yml`:
   - Add secrets check to pre-commit

## Explicitly Out of Scope

- Do NOT add runtime secret detection
- Do NOT modify auth flow
- Do NOT add secret rotation

## Acceptance Criteria

- [x] Pre-commit hook scans for secrets
- [x] All secrets in redaction list
- [x] No `execute_sql` in codebase
- [x] All console.* calls use redact()
- [x] Client bundle verified clean

## Verification Commands

```bash
pnpm test -- src/security/
pnpm build
# Inspect .next/static/chunks for secrets
rg -l "GEMINI_API_KEY" .next/ || echo "No leaks"
```

## Agent Prompt

```
Complete task 17-secrets-audit from docs/tasks/.

Goal: Verify no secrets exposed in client bundles or logs.

Create:
1. .cursor/hooks/check-secrets.mjs - pre-commit scanner
2. src/security/no-execute.test.ts - SQL execution guard
3. Update src/config/redact.ts - add new secrets
4. Update lefthook.yml - add secrets hook

Audit:
- All console.* calls use redact()
- No secrets in string literals
- Client bundle clean

Follow deshimock-tdd for the test.
```
