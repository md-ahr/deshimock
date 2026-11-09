# DeshiMock Operations Runbook

For deploy prerequisites and secrets, see [deploy-cloudflare.md](./deploy-cloudflare.md). For launch sign-off, see [LAUNCH_CHECKLIST.md](./LAUNCH_CHECKLIST.md).

## Contacts

| Role | Contact |
|------|---------|
| Product / support email | ahr.web.pro@gmail.com |
| On-call | Operator (you) — set phone/Slack before launch day |

---

## Rollback

### Cloudflare Workers (fast)

```bash
pnpm exec wrangler deployments list
pnpm exec wrangler rollback
```

Confirm with smoke tests:

```bash
./scripts/smoke-test.sh https://deshimock.drawtheme.com
```

### Git-based rollback

1. Revert the bad commit on `main` (or deploy a known-good tag).
2. Re-run the Cloudflare Git build on `main`, **or** `pnpm deploy` from that revision after `wrangler login`.
3. Re-run smoke tests and watch `pnpm exec wrangler tail` for 10 minutes.

### Supabase migrations

Migrations are **forward-only** in production. Do not drop tables in a panic. If a migration caused issues, ship a corrective migration (`docs/tasks/27-migration-workflow.md`) rather than editing applied SQL.

---

## Smoke test

```bash
./scripts/smoke-test.sh https://deshimock.drawtheme.com
```

Checks:

- `GET /api/health` returns JSON with `"status":"ok"`
- Homepage contains `DeshiMock`
- `/privacy` and `/terms` return 200

---

## Common issues

### `/api/health`, `/privacy`, or `/terms` return 404

**Cause:** Stale Worker deployment or routes not in the deployed bundle.

**Fix:**

1. `pnpm build:cloudflare && pnpm deploy`
2. Confirm `app/api/health/route.ts` and legal pages exist in the deployed commit.
3. Re-run smoke test.

### Sign-in redirects to localhost

**Cause:** `NEXT_PUBLIC_APP_URL` or Supabase **Site URL** still points at localhost.

**Fix:**

1. Set Worker secret `NEXT_PUBLIC_APP_URL` to production origin (no trailing slash).
2. Supabase → Authentication → URL configuration: match Site URL and Redirect URLs (`/auth/confirm`, etc.).

### Generation returns 502 / quota errors

**Cause:** Gemini quota, missing `GEMINI_API_KEY`, or Worker CPU timeout.

**Fix:**

1. `pnpm exec wrangler secret list` — confirm `GEMINI_API_KEY`.
2. GCP console: billing and Generative Language API enabled.
3. `pnpm exec wrangler tail` — look for `ModelQuotaError` or timeout.
4. Reduce schema size / row count; check per-user quota in `src/config/limits.ts`.

### Semantic cache misses / high LLM cost

**Cause:** KV binding missing or new schema hashes.

**Fix:**

1. Confirm `SEMANTIC_CACHE` in `wrangler.jsonc` matches account namespaces (`scripts/setup-kv.sh`).
2. Admin cost route (`/api/admin/costs`) for `DESHIMOCK_ADMIN_USER_IDS`.

### Turnstile failures on generate

**Cause:** Missing or mismatched site/secret keys.

**Fix:** Set `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` on the Worker. Local dev can omit secret (see `.env.example`).

### Build fails on Cloudflare

**Cause:** TypeScript, OpenNext, or fake D1 IDs in `wrangler.jsonc`.

**Fix:**

```bash
pnpm typecheck
pnpm build:cloudflare
```

Do not add placeholder `database_id` for D1 unless you use D1 ([deploy-cloudflare.md](./deploy-cloudflare.md) §6).

---

## Observability

| Signal | Where |
|--------|--------|
| Errors | Sentry (`NEXT_PUBLIC_SENTRY_DSN`) |
| Product analytics | PostHog (`NEXT_PUBLIC_POSTHOG_KEY`) |
| Request logs | `pnpm exec wrangler tail` |
| Worker metrics | Cloudflare dashboard → Workers → deshimock |
| LLM cost | `generation_history.cost_usd` + `/api/admin/costs` |

---

## Escalation

1. **User-visible outage** — rollback Worker, post status if needed, inspect Sentry + `wrangler tail`.
2. **Auth broken** — Supabase status, URL config, service role key rotation.
3. **Data / RLS concern** — stop deploys; review Supabase logs; no `execute_sql` on user paste (invariant).

Document incident time, deploy version (`wrangler deployments list`), and fix in your team notes.
