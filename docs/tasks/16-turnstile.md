# Task 16: Cloudflare Turnstile Integration

## Status

✅ **Done** (set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` / `TURNSTILE_SECRET_KEY` in production to enforce)

## Goal

Add Turnstile CAPTCHA to auth and generate endpoints to prevent bot abuse.

## Context & Relevant Files

- `components/auth-form.tsx` - Auth forms
- `components/schema-form.tsx` - Generate form
- `app/api/generate/route.ts` - Generate endpoint
- `docs/PRODUCTION_PLAN.md` - Phase 2.3

## Dependencies

- Task 15 (rate limiting) should be complete

## Step-by-Step Scope

1. Add environment variables:
   ```
   NEXT_PUBLIC_TURNSTILE_SITE_KEY=xxx
   TURNSTILE_SECRET_KEY=xxx
   ```

2. Create `src/turnstile/client.tsx`:
   ```typescript
   'use client';
   
   import { Turnstile } from '@marsidev/react-turnstile';
   
   export function TurnstileWidget({
     onSuccess,
   }: {
     onSuccess: (token: string) => void;
   }) {
     return (
       <Turnstile
         siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
         onSuccess={onSuccess}
         options={{ size: 'invisible' }}
       />
     );
   }
   ```

3. Create `src/turnstile/verify.ts`:
   ```typescript
   export async function verifyTurnstile(token: string): Promise<boolean> {
     const response = await fetch(
       'https://challenges.cloudflare.com/turnstile/v0/siteverify',
       {
         method: 'POST',
         headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
         body: new URLSearchParams({
           secret: process.env.TURNSTILE_SECRET_KEY!,
           response: token,
         }),
       }
     );
     const data = await response.json();
     return data.success === true;
   }
   ```

4. Update `components/schema-form.tsx`:
   - Add TurnstileWidget
   - Include token in generate request

5. Update `app/api/generate/route.ts`:
   - Verify Turnstile token before processing
   - Graceful fallback if Turnstile unavailable

6. Install dependency:
   ```bash
   pnpm add @marsidev/react-turnstile
   ```

## Explicitly Out of Scope

- Do NOT add Turnstile to all forms
- Do NOT modify auth flow (separate security track)
- Do NOT add CAPTCHA fallback

## Acceptance Criteria

- [x] Invisible Turnstile on generate form
- [x] Token verified server-side
- [x] 403 response on failed verification
- [x] Graceful degradation if widget fails to load
- [x] Environment variables documented

## Verification Commands

```bash
pnpm typecheck
pnpm lint
pnpm build
# Manual: test generate with DevTools network tab
```

## Agent Prompt

```
Complete task 16-turnstile from docs/tasks/.

Goal: Add Cloudflare Turnstile to prevent bot abuse.

Install: pnpm add @marsidev/react-turnstile

Create:
1. src/turnstile/client.tsx - invisible widget
2. src/turnstile/verify.ts - server-side verification
3. Update components/schema-form.tsx - add widget
4. Update app/api/generate/route.ts - verify token

Use invisible mode (size: 'invisible').
Return 403 on failed verification.

Update .env.example with TURNSTILE vars.
```
