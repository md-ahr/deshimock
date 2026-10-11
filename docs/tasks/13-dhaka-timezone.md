# Task 13: Asia/Dhaka Timezone for Quotas

## Status

✅ **Done**

## Goal

Change quota reset from Pacific time to Asia/Dhaka for natural UX with BD users.

## Context & Relevant Files

- `src/quota/pacific.ts` - Current Pacific day calculation
- `docs/ARCHITECTURE.md` - ADR-003 documents this decision
- `docs/PRODUCTION_PLAN.md` - Phase 2.1

## Dependencies

- Task 12 (hybrid pipeline) should be complete

## Step-by-Step Scope

1. Rename `src/quota/pacific.ts` to `src/quota/dhaka.ts`

2. Update `src/quota/dhaka.ts`:
   ```typescript
   export function dhakaDay(date: Date): string {
     return date.toLocaleDateString('en-CA', {
       timeZone: 'Asia/Dhaka'
     });
   }
   
   export function dhakaResetMessage(): string {
     return 'Resets at midnight Bangladesh time.';
   }
   ```

3. Update all imports:
   - `app/api/generate/route.ts`
   - `src/config/copy.ts` (update reset message)

4. Update tests in `src/quota/dhaka.test.ts`:
   - Test day rolls at midnight Dhaka (UTC+6)
   - Test edge cases around midnight

5. Update `src/config/copy.ts`:
   - Change `quotaReset` to "Resets at midnight Bangladesh time."

## Explicitly Out of Scope

- Do NOT change per-user quota logic (task 14)
- Do NOT add rate limiting (task 15)
- Do NOT modify UI components

## Acceptance Criteria

- [x] Quota day calculated in Asia/Dhaka timezone
- [x] Reset message mentions "Bangladesh time"
- [x] Tests verify correct day rollover
- [x] All imports updated from pacific to dhaka

## Verification Commands

```bash
pnpm test -- src/quota/dhaka.test.ts
pnpm test
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 13-dhaka-timezone from docs/tasks/.

Goal: Change quota reset from Pacific to Asia/Dhaka timezone.

Steps:
1. Rename src/quota/pacific.ts → src/quota/dhaka.ts
2. Change timezone to 'Asia/Dhaka' (UTC+6)
3. Update copy.quotaReset to "Bangladesh time"
4. Update all imports

Read docs/ARCHITECTURE.md ADR-003 for context.

Follow deshimock-tdd: update tests first.
```
