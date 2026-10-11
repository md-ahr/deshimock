# Task 30: Manual bKash/Nagad Payments

> **Status: Locked for v2 — out of scope.** Do not implement. The current launch ships free-tier quotas without payments. Reopen only when v2 monetization starts.

## Goal

Add manual mobile payment flow for BD users.

## Context & Relevant Files

- `docs/PRODUCTION_PLAN.md` - Phase 7.1
- `src/config/limits.ts` - Quota tiers

## Dependencies

- Task 14 (per-user quota) must be complete

## Step-by-Step Scope

1. Create `app/pricing/page.tsx`:
   ```typescript
   import { PricingContent } from '@/components/pricing-content';
   
   export const metadata = {
     title: 'Pricing - DeshiMock',
   };
   
   export default function PricingPage() {
     return <PricingContent />;
   }
   ```

2. Create `components/pricing-content.tsx`:
   - Free tier: 50 runs/day
   - Credit packs:
     - ৳199: 100 extra runs
     - ৳499: 300 extra runs
   - Payment instructions for bKash/Nagad
   - Display payment number

3. Create `supabase/migrations/0007_credits.sql`:
   ```sql
   CREATE TABLE credits (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     amount INT NOT NULL,
     source TEXT NOT NULL, -- 'bkash', 'nagad', 'admin'
     transaction_id TEXT,
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   
   ALTER TABLE credits ENABLE ROW LEVEL SECURITY;
   
   CREATE POLICY "Users can read own credits"
     ON credits FOR SELECT
     USING (auth.uid() = user_id);
   ```

4. Create `app/admin/credits/page.tsx`:
   - List pending verifications
   - Add credits to user
   - Mark transaction as processed

5. Create `src/quota/credits.ts`:
   ```typescript
   export async function getUserCredits(
     supabase: SupabaseClient,
     userId: string
   ): Promise<number> {
     const { data } = await supabase
       .from('credits')
       .select('amount')
       .eq('user_id', userId);
     
     return data?.reduce((sum, c) => sum + c.amount, 0) || 0;
   }
   ```

## Explicitly Out of Scope

- Do NOT implement automatic verification
- Do NOT add SSLCommerz (task 31)
- Do NOT add subscription model

## Acceptance Criteria

- [ ] Pricing page shows credit packs
- [ ] Instructions for bKash/Nagad payment
- [ ] Admin can add credits
- [ ] User sees credit balance
- [ ] Credits apply to generation quota

## Verification Commands

```bash
pnpm typecheck
pnpm lint
pnpm build
# Manual: test admin credit flow
```

## Agent Prompt

```
LOCKED FOR V2 — OUT OF SCOPE. Do not implement task 30-manual-bkash.

This task is deferred. Stop and pick task 33-launch-checklist instead.

Goal (v2 only): Add manual mobile payment flow for credits.

Create:
1. app/pricing/page.tsx - pricing display
2. components/pricing-content.tsx - tiers and instructions
3. supabase/migrations/0007_credits.sql - credits table
4. app/admin/credits/page.tsx - admin panel
5. src/quota/credits.ts - credit queries

Credit packs:
- ৳199 = 100 runs
- ৳499 = 300 runs

Follow deshimock-ui skill for pricing page styling.
Follow deshimock-migration skill for migration.
```
