# Task 21: PostHog Analytics Integration

## Status

✅ **Done**

## Goal

Add usage analytics to understand user behavior with PostHog.

## Context & Relevant Files

- `docs/PRODUCTION_PLAN.md` - Phase 4.1
- `components/` - UI components to instrument
- `app/api/generate/route.ts` - Server events

## Dependencies

- Task 12 (hybrid pipeline) should be complete

## Step-by-Step Scope

1. Install PostHog:
   ```bash
   pnpm add posthog-js posthog-node
   ```

2. Create `src/analytics/posthog.ts`:
   ```typescript
   import posthog from 'posthog-js';
   
   export function initPostHog() {
     if (typeof window !== 'undefined') {
       posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
         api_host: 'https://app.posthog.com',
         capture_pageview: false,
       });
     }
   }
   
   export function trackEvent(event: string, properties?: Record<string, unknown>) {
     posthog.capture(event, properties);
   }
   ```

3. Create `src/analytics/events.ts`:
   ```typescript
   export const EVENTS = {
     SIGNUP_COMPLETED: 'signup_completed',
     SCHEMA_PASTED: 'schema_pasted',
     GENERATION_STARTED: 'generation_started',
     GENERATION_COMPLETED: 'generation_completed',
     GENERATION_FAILED: 'generation_failed',
     DOWNLOAD_CLICKED: 'download_clicked',
     HISTORY_VIEWED: 'history_viewed',
   } as const;
   ```

4. Create `components/analytics-provider.tsx`:
   ```typescript
   'use client';
   
   import { useEffect } from 'react';
   import { initPostHog } from '@/analytics/posthog';
   
   export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
     useEffect(() => {
       initPostHog();
     }, []);
     return <>{children}</>;
   }
   ```

5. Instrument key events:
   - `schema_pasted` - table count only, no content
   - `generation_started/completed/failed` - row count, table count
   - `download_clicked` - format (sql/json/csv)

## Explicitly Out of Scope

- Do NOT track PII
- Do NOT track schema content
- Do NOT add event replay

## Acceptance Criteria

- [ ] PostHog initialized on client
- [ ] Key events tracked
- [ ] No PII in event payloads
- [ ] Dashboard shows activation funnel

## Verification Commands

```bash
pnpm typecheck
pnpm lint
pnpm build
# Manual: verify events in PostHog dashboard
```

## Agent Prompt

```
Complete task 21-posthog-analytics from docs/tasks/.

Goal: Add PostHog analytics for usage tracking.

Install: pnpm add posthog-js posthog-node

Create:
1. src/analytics/posthog.ts - client initialization
2. src/analytics/events.ts - event constants
3. components/analytics-provider.tsx - React provider

Track events:
- schema_pasted (table count only)
- generation_started/completed/failed
- download_clicked (format)

No PII in events. No schema content.

Update .env.example with POSTHOG vars.
```
