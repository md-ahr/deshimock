# Task 22: Sentry Error Tracking

## Status

✅ **Done**

## Goal

Add structured error tracking for production debugging with Sentry.

## Context & Relevant Files

- `app/error.tsx` - Error boundary
- `docs/PRODUCTION_PLAN.md` - Phase 4.2
- `wrangler.jsonc` - Workers config

## Dependencies

- Task 21 (PostHog) should be complete

## Step-by-Step Scope

1. Install Sentry:
   ```bash
   pnpm add @sentry/nextjs @sentry/cloudflare
   ```

2. Create `src/monitoring/sentry.ts`:
   ```typescript
   import * as Sentry from '@sentry/nextjs';
   
   export function initSentry() {
     Sentry.init({
       dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
       environment: process.env.NODE_ENV,
       tracesSampleRate: 0.1,
       beforeSend(event) {
         // Scrub sensitive data
         if (event.request?.data) {
           delete event.request.data;
         }
         return event;
       },
     });
   }
   
   export function captureError(error: Error, context?: Record<string, unknown>) {
     Sentry.captureException(error, { extra: context });
   }
   ```

3. Create `sentry.client.config.ts`:
   - Client-side Sentry initialization

4. Create `sentry.server.config.ts`:
   - Server-side Sentry initialization

5. Update `app/error.tsx`:
   ```typescript
   'use client';
   
   import { useEffect } from 'react';
   import { captureError } from '@/monitoring/sentry';
   
   export default function Error({
     error,
     reset,
   }: {
     error: Error & { digest?: string };
     reset: () => void;
   }) {
     useEffect(() => {
       captureError(error, { digest: error.digest });
     }, [error]);
     
     // ... existing UI
   }
   ```

6. Update `app/api/generate/route.ts`:
   - Capture errors with context
   - Never include schema in error payload

## Explicitly Out of Scope

- Do NOT add replay feature
- Do NOT track performance issues
- Do NOT add source maps upload

## Acceptance Criteria

- [ ] Sentry captures unhandled exceptions
- [ ] Error boundary reports to Sentry
- [ ] No secrets or schemas in payloads
- [ ] Errors visible in Sentry dashboard

## Verification Commands

```bash
pnpm typecheck
pnpm lint
pnpm build
# Trigger test error and verify in Sentry
```

## Agent Prompt

```
Complete task 22-sentry-errors from docs/tasks/.

Goal: Add Sentry error tracking.

Install: pnpm add @sentry/nextjs @sentry/cloudflare

Create:
1. src/monitoring/sentry.ts - initialization and helpers
2. sentry.client.config.ts
3. sentry.server.config.ts
4. Update app/error.tsx - capture errors

Scrub before send:
- No request data
- No schema content
- No secrets

Update .env.example with SENTRY_DSN.
```
