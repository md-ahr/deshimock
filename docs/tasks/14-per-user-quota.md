# Task 14: Per-User Quotas

## Status

✅ **Done** (migration applied on Supabase `deshimock`)

## Goal

Change from app-wide 30 runs/day to per-user quotas with tiers.

## Context & Relevant Files

- `src/quota/dhaka.ts` - Day calculation (task 13)
- `src/config/limits.ts` - Current limits
- `app/api/generate/route.ts` - Quota check
- `docs/PRODUCTION_PLAN.md` - Phase 2.1

## Dependencies

- Task 13 (Dhaka timezone) must be complete

## Step-by-Step Scope

1. Update `src/config/limits.ts`:
   ```typescript
   export const quotaTiers = {
     free: {
       runsPerDay: 50,
       maxRowsPerTable: 1000,
     },
     paid: {
       runsPerDay: 500,
       maxRowsPerTable: 10000,
     },
   } as const;
   
   export type QuotaTier = keyof typeof quotaTiers;
   ```

2. Create `supabase/migrations/0005_user_quota.sql`:
   ```sql
   ALTER TABLE users ADD COLUMN quota_tier TEXT NOT NULL DEFAULT 'free';
   ALTER TABLE users ADD CONSTRAINT valid_quota_tier 
     CHECK (quota_tier IN ('free', 'paid'));
   ```

3. Create `src/quota/user-quota.ts`:
   ```typescript
   import { quotaTiers, QuotaTier } from '@/config/limits';
   import { dhakaDay } from './dhaka';
   
   export async function getUserQuota(
     supabase: SupabaseClient,
     userId: string
   ): Promise<{ tier: QuotaTier; runsToday: number; limit: number }> {
     // Get user tier
     const { data: user } = await supabase
       .from('users')
       .select('quota_tier')
       .eq('id', userId)
       .single();
     
     const tier = (user?.quota_tier || 'free') as QuotaTier;
     
     // Count today's runs
     const today = dhakaDay(new Date());
     const { count } = await supabase
       .from('generation_history')
       .select('*', { count: 'exact', head: true })
       .eq('user_id', userId)
       .gte('created_at', `${today}T00:00:00+06:00`);
     
     return {
       tier,
       runsToday: count || 0,
       limit: quotaTiers[tier].runsPerDay,
     };
   }
   ```

4. Update `app/api/generate/route.ts`:
   - Use `getUserQuota` instead of app-wide count
   - Enforce per-tier row limits
   - Return remaining quota in response

5. Update `src/config/copy.ts`:
   - Update `quota` function to be tier-aware

## Explicitly Out of Scope

- Do NOT implement payment integration (tasks 30-32)
- Do NOT add admin tier management
- Do NOT add rate limiting (task 15)

## Acceptance Criteria

- [x] Each user has independent quota
- [x] Free tier: 50 runs/day, 1000 rows max
- [x] Paid tier: 500 runs/day, 10000 rows max
- [x] Migration adds quota_tier column
- [x] API returns remaining quota

## Verification Commands

```bash
pnpm test -- src/quota/user-quota.test.ts
pnpm test
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 14-per-user-quota from docs/tasks/.

Goal: Implement per-user quotas with tier limits.

Tiers:
- Free: 50 runs/day, 1000 rows/table
- Paid: 500 runs/day, 10000 rows/table

Create:
1. Update src/config/limits.ts with quotaTiers
2. Create migration supabase/migrations/0005_user_quota.sql
3. Create src/quota/user-quota.ts
4. Update app/api/generate/route.ts

Follow deshimock-migration skill for migration file.
Follow deshimock-tdd: write tests first.
```
