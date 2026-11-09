# DeshiMock Launch Checklist

Production URL (current): **https://deshimock.drawtheme.com**  
Target custom domain: **deshimock.com** (optional for v1 if drawtheme subdomain is canonical)

Payments (bKash, SSLCommerz, Paddle) are **v2** — skip for this launch.

---

## Pre-Launch

### Compliance

- [ ] Privacy policy reviewed (`/privacy`)
- [ ] Terms of service reviewed (`/terms`)
- [ ] Gemini API billing enabled (pay-as-you-go GCP project)
- [x] Payments deferred to v2

### Infrastructure

- [ ] Production Supabase project (migrations `0001`–`0006` applied)
- [ ] Cloudflare Workers **Paid** plan (see `wrangler.jsonc` `limits.cpu_ms`)
- [ ] Domain configured (`deshimock.com` or confirmed drawtheme subdomain)
- [ ] SSL certificates valid (Cloudflare-managed)
- [x] KV namespace `SEMANTIC_CACHE` bound in `wrangler.jsonc`

### Secrets (Worker / `.dev.vars`)

Required for runtime:

- [ ] `GEMINI_API_KEY`
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] `NEXT_PUBLIC_APP_URL` (canonical origin, no trailing slash)

Recommended for launch:

- [ ] `TURNSTILE_SECRET_KEY` + `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
- [ ] `NEXT_PUBLIC_SENTRY_DSN`
- [ ] `NEXT_PUBLIC_POSTHOG_KEY` (+ `POSTHOG_API_KEY` for server events if used)
- [ ] `DESHIMOCK_ADMIN_USER_IDS` (for `/api/admin/costs`)

Verify: `pnpm exec wrangler secret list` (see [deploy-cloudflare.md](./deploy-cloudflare.md)).

### Monitoring

- [ ] Sentry project configured (`NEXT_PUBLIC_SENTRY_DSN`)
- [ ] PostHog project + key (`NEXT_PUBLIC_POSTHOG_KEY`)
- [ ] Error alerting (Sentry alerts / Cloudflare notifications)
- [ ] Cost tracking active (migration `0006`, admin costs route)

### Testing

- [x] All unit tests pass (`pnpm test`) — verified 2026-10-12 (384 tests)
- [x] Production build passes (`pnpm build` and `pnpm build:cloudflare`) — verified 2026-10-12 locally
- [ ] E2E tests pass (`E2E_TEST_EMAIL` / `E2E_TEST_PASSWORD` set → `pnpm test:e2e`)
- [ ] Load test confirms capacity (manual or k6; target: sustain `/api/generate` under Worker limits)
- [ ] Manual QA (sign-up, generate, download SQL/JSON/CSV, history, delete)

---

## Launch Day

- [ ] Production deploy verified (Cloudflare Git build on `main`, or `pnpm deploy`)
- [ ] Smoke tests passing: `./scripts/smoke-test.sh https://deshimock.drawtheme.com`
- [ ] Monitoring dashboards open (Sentry, PostHog, Cloudflare Workers analytics)
- [ ] On-call contact ready (see [RUNBOOK.md](./RUNBOOK.md))
- [x] Rollback plan documented ([RUNBOOK.md](./RUNBOOK.md))

---

## Post-Launch

- [ ] Monitor error rates (&lt;1%)
- [ ] Track activation funnel (landing → signup → first generate → download)
- [ ] Respond to support &lt;24h (`ahr.web.pro@gmail.com`)
- [ ] Sean Ellis survey at 2 weeks

---

## Verification log

Record date and result when an item is checked.

| Check | Command / URL | Last verified | Result |
|-------|----------------|---------------|--------|
| Unit tests | `pnpm test` | 2026-10-12 | Pass (384 tests) |
| Node build | `pnpm build` | 2026-10-12 | Run after `pnpm typecheck` |
| Workers build | `pnpm build:cloudflare` | 2026-10-12 | Pass (agent) |
| Smoke | `./scripts/smoke-test.sh <BASE_URL>` | 2026-10-12 | **Fail** until prod deploy |
| Health | `GET /api/health` → `{"status":"ok"}` | 2026-10-12 | **404** on current prod |
| Legal | `/privacy`, `/terms` → 200 | 2026-10-12 | **404** on current prod |

---

## Quick commands

```bash
pnpm test
pnpm build
pnpm build:cloudflare
./scripts/smoke-test.sh https://deshimock.drawtheme.com
pnpm exec wrangler tail
```
