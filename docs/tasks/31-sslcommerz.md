# Task 31: SSLCommerz Integration

> **Status: Locked for v2 — out of scope.** Do not implement. The current launch ships free-tier quotas without payments. Reopen only when v2 monetization starts.

## Goal

Integrate SSLCommerz for automated BDT payments.

## Context & Relevant Files

- `docs/PRODUCTION_PLAN.md` - Phase 7.2
- `app/pricing/page.tsx` - Pricing page (task 30)

## Dependencies

- Task 30 (manual bKash) must be complete

## Step-by-Step Scope

1. Install SSLCommerz SDK (or use REST API):
   ```bash
   # No official SDK, use fetch
   ```

2. Create `src/payments/sslcommerz.ts`:
   ```typescript
   interface SSLCommerzConfig {
     storeId: string;
     storePassword: string;
     sandbox: boolean;
   }
   
   export async function initiatePayment(config: SSLCommerzConfig, params: {
     amount: number;
     currency: 'BDT';
     productName: string;
     customerName: string;
     customerEmail: string;
     successUrl: string;
     failUrl: string;
     cancelUrl: string;
     ipnUrl: string;
   }) {
     const url = config.sandbox
       ? 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php'
       : 'https://securepay.sslcommerz.com/gwprocess/v4/api.php';
     
     const response = await fetch(url, {
       method: 'POST',
       headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
       body: new URLSearchParams({
         store_id: config.storeId,
         store_passwd: config.storePassword,
         total_amount: String(params.amount),
         currency: params.currency,
         tran_id: crypto.randomUUID(),
         product_name: params.productName,
         cus_name: params.customerName,
         cus_email: params.customerEmail,
         success_url: params.successUrl,
         fail_url: params.failUrl,
         cancel_url: params.cancelUrl,
         ipn_url: params.ipnUrl,
       }),
     });
     
     return response.json();
   }
   ```

3. Create `app/api/payments/checkout/route.ts`:
   - Create SSLCommerz session
   - Redirect to payment gateway

4. Create `app/api/payments/ipn/route.ts`:
   - Verify IPN signature
   - Add credits to user
   - Mark transaction complete

5. Create `app/checkout/success/page.tsx`:
   - Show success message
   - Display new credit balance

6. Update `components/pricing-content.tsx`:
   - Add "Pay Now" buttons
   - Link to checkout flow

## Explicitly Out of Scope

- Do NOT add subscription billing
- Do NOT add refund handling
- Do NOT add invoice generation

## Acceptance Criteria

- [ ] Checkout initiates SSLCommerz payment
- [ ] IPN verifies and credits account
- [ ] Success page shows confirmation
- [ ] Credits immediately available

## Verification Commands

```bash
pnpm typecheck
pnpm lint
# Test in SSLCommerz sandbox mode
```

## Agent Prompt

```
LOCKED FOR V2 — OUT OF SCOPE. Do not implement task 31-sslcommerz.

This task is deferred. Stop and pick task 33-launch-checklist instead.

Goal (v2 only): Integrate SSLCommerz for automated BDT payments.

Create:
1. src/payments/sslcommerz.ts - API client
2. app/api/payments/checkout/route.ts - initiate payment
3. app/api/payments/ipn/route.ts - IPN webhook
4. app/checkout/success/page.tsx - confirmation page
5. Update components/pricing-content.tsx - pay buttons

Environment vars:
- SSLCOMMERZ_STORE_ID
- SSLCOMMERZ_STORE_PASSWORD
- SSLCOMMERZ_SANDBOX (true/false)

Verify IPN signature before crediting.
```
