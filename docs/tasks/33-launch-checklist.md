# Task 33: Launch Checklist

## Status

✅ **Done**

## Goal

Final verification before production launch.

## Context & Relevant Files

- `docs/PRODUCTION_PLAN.md` - Phase 8
- Tasks 01–29 complete
- Tasks 30–32 (payments) are locked for v2 and out of scope

## Dependencies

- Task 29 (semantic caching) must be complete
- Tasks 30–32 are not required

## Step-by-Step Scope

1. Create `docs/LAUNCH_CHECKLIST.md`:
   ```markdown
   # DeshiMock Launch Checklist
   
   ## Pre-Launch
   
   ### Compliance
   - [ ] Privacy policy reviewed
   - [ ] Terms of service reviewed
   - [ ] Gemini API billing enabled
   - Payments (bKash, SSLCommerz, Paddle) are v2 — skip them
   
   ### Infrastructure
   - [ ] Production Supabase project
   - [ ] Cloudflare Workers paid plan
   - [ ] Domain configured (deshimock.com)
   - [ ] SSL certificates valid
   - [ ] KV namespace created
   
   ### Secrets
   - [ ] GEMINI_API_KEY set
   - [ ] SUPABASE_SERVICE_ROLE_KEY set
   - [ ] TURNSTILE_SECRET_KEY set
   - [ ] SENTRY_DSN set
   - [ ] POSTHOG_KEY set
   
   ### Monitoring
   - [ ] Sentry project configured
   - [ ] PostHog dashboards ready
   - [ ] Error alerting enabled
   - [ ] Cost tracking active
   
   ### Testing
   - [ ] All unit tests pass
   - [ ] E2E tests pass
   - [ ] Load test confirms capacity
   - [ ] Manual QA complete
   
   ## Launch Day
   
   - [ ] Production deploy verified
   - [ ] Smoke tests passing
   - [ ] Monitoring dashboards open
   - [ ] On-call contact ready
   - [ ] Rollback plan documented
   
   ## Post-Launch
   
   - [ ] Monitor error rates (<1%)
   - [ ] Track activation funnel
   - [ ] Respond to support <24h
   - [ ] Sean Ellis survey at 2 weeks
   ```

2. Create `scripts/smoke-test.sh`:
   ```bash
   #!/bin/bash
   
   BASE_URL=${1:-"https://deshimock.drawtheme.com"}
   
   echo "Testing health endpoint..."
   curl -sf "$BASE_URL/api/health" || exit 1
   
   echo "Testing homepage..."
   curl -sf "$BASE_URL" | grep -q "DeshiMock" || exit 1
   
   echo "Testing privacy page..."
   curl -sf "$BASE_URL/privacy" || exit 1
   
   echo "All smoke tests passed!"
   ```

3. Create `docs/RUNBOOK.md`:
   - Rollback procedures
   - Common issues and fixes
   - Escalation contacts

4. Verify all checklist items:
   - Run full test suite
   - Deploy to production
   - Execute smoke tests
   - Verify monitoring

## Explicitly Out of Scope

- Do NOT automate all checks
- Do NOT add feature flags
- Do NOT add A/B testing
- Do NOT implement payments (tasks 30–32 are locked for v2)

## Acceptance Criteria

- [x] Launch checklist documented (`docs/LAUNCH_CHECKLIST.md`)
- [x] Smoke test script works (`scripts/smoke-test.sh`)
- [x] Runbook covers common issues (`docs/RUNBOOK.md`)
- [ ] All pre-launch items verified (operator sign-off in `LAUNCH_CHECKLIST.md`)

## Verification Commands

```bash
pnpm test
pnpm build
./scripts/smoke-test.sh https://deshimock.drawtheme.com
```

## Agent Prompt

```
Complete task 33-launch-checklist from docs/tasks/.

Goal: Final verification before production launch.

Create:
1. docs/LAUNCH_CHECKLIST.md - comprehensive checklist
2. scripts/smoke-test.sh - quick verification script
3. docs/RUNBOOK.md - operational procedures

Checklist covers:
- Compliance (legal pages, API keys)
- Infrastructure (Cloudflare, Supabase, domain)
- Secrets (all env vars)
- Monitoring (Sentry, PostHog)
- Testing (unit, E2E, load)

Run smoke test and verify all items.
```
