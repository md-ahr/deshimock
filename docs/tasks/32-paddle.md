# Task 32: Paddle Integration for International Payments

> **Status: Locked for v2 — out of scope.** Do not implement. The current launch ships free-tier quotas without payments. Reopen only when v2 monetization starts.

## Goal

Add Paddle for USD subscriptions targeting international users.

## Context & Relevant Files

- `docs/PRODUCTION_PLAN.md` - Phase 7.3
- `app/pricing/page.tsx` - Pricing page

## Dependencies

- Task 31 (SSLCommerz) should be complete

## Step-by-Step Scope

1. Install Paddle SDK:
   ```bash
   pnpm add @paddle/paddle-node-sdk
   ```

2. Create `src/payments/paddle.ts`:
   ```typescript
   import Paddle from '@paddle/paddle-node-sdk';
   
   export function createPaddleClient() {
     return new Paddle(process.env.PADDLE_API_KEY!);
   }
   
   export async function createCheckout(params: {
     priceId: string;
     userId: string;
     email: string;
     successUrl: string;
   }) {
     const client = createPaddleClient();
     return client.transactions.create({
       items: [{ price_id: params.priceId, quantity: 1 }],
       customer: { email: params.email },
       custom_data: { user_id: params.userId },
       checkout: {
         url: params.successUrl,
       },
     });
   }
   ```

3. Create `app/api/payments/paddle/route.ts`:
   - Verify webhook signature
   - Handle subscription events:
     - `subscription.created`
     - `subscription.updated`
     - `subscription.cancelled`

4. Create `supabase/migrations/0008_subscriptions.sql`:
   ```sql
   CREATE TABLE subscriptions (
     id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
     user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
     paddle_subscription_id TEXT NOT NULL,
     plan TEXT NOT NULL, -- 'monthly', 'yearly'
     status TEXT NOT NULL, -- 'active', 'cancelled', 'past_due'
     current_period_end TIMESTAMPTZ,
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   ```

5. Update `components/pricing-content.tsx`:
   - Add international pricing section
   - $5/month, $49/year options
   - Currency toggle (BDT/USD)

6. Update `src/quota/user-quota.ts`:
   - Check for active subscription
   - Apply paid tier limits

## Explicitly Out of Scope

- Do NOT add enterprise pricing
- Do NOT add team subscriptions
- Do NOT add prorated upgrades

## Acceptance Criteria

- [ ] Paddle checkout works
- [ ] Webhook syncs subscription status
- [ ] Active subscription upgrades to paid tier
- [ ] Cancellation reverts to free tier

## Verification Commands

```bash
pnpm typecheck
pnpm lint
# Test with Paddle sandbox
```

## Agent Prompt

```
LOCKED FOR V2 — OUT OF SCOPE. Do not implement task 32-paddle.

This task is deferred. Stop and pick task 33-launch-checklist instead.

Goal (v2 only): Add Paddle for international USD subscriptions.

Install: pnpm add @paddle/paddle-node-sdk

Create:
1. src/payments/paddle.ts - Paddle client
2. app/api/payments/paddle/route.ts - webhook handler
3. supabase/migrations/0008_subscriptions.sql
4. Update components/pricing-content.tsx - USD pricing

Plans:
- Monthly: $5
- Yearly: $49

Handle webhooks:
- subscription.created → activate paid tier
- subscription.cancelled → revert to free

Follow deshimock-migration skill.
```
