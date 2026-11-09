# Deploy DeshiMock on Cloudflare Workers

DeshiMock runs on Cloudflare via [OpenNext](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`). Supabase stays your database and auth provider; GLM runs from the Worker using server secrets.

## Prerequisites

- Cloudflare account (Workers **Paid** recommended for longer `/api/generate` runs; see `limits.cpu_ms` in `wrangler.jsonc`).
- Supabase project with migrations applied (`supabase/migrations/`).
- GLM Coding Plan API key (`GLM_API_KEY`).
- Node.js ≥ 20.9, pnpm ≥ 11.

## 1. Supabase

1. Run migrations on the Supabase project in order (`supabase/migrations/0001` … `0007`). Latest: `0007_supabase_cleanup.sql` drops legacy `generation_history.region` and `glm_slots`. Use the SQL editor, `supabase db push`, or operator MCP `apply_migration`.
2. In **Authentication → URL configuration**, set:
   - **Site URL**: `https://<your-worker>.<your-subdomain>.workers.dev` (or your custom domain). Do not leave `http://localhost:3000` here in production.
   - **Redirect URLs**: same origin plus `/auth/confirm` (and paths under it, e.g. `https://…/auth/confirm?next=/generate`).
3. Set **`NEXT_PUBLIC_APP_URL`** on the Worker to that same origin (no trailing slash). Sign-up and password-reset emails use it so links never point at localhost.
4. Copy **Project URL**, **publishable key**, and **service role key** (server only).

## 2. Local Workers preview

```bash
cp .dev.vars.example .dev.vars
# Fill GLM_API_KEY, NEXT_PUBLIC_SUPABASE_*, SUPABASE_SERVICE_ROLE_KEY

pnpm install
pnpm preview
```

Open the URL Wrangler prints. Use this to verify login, generate, history, and downloads before deploying.

Day-to-day UI work can still use `pnpm dev` (Node). `next.config.ts` calls `initOpenNextCloudflareForDev()` so bindings behave correctly when you need them.

## 3. Deploy from your machine

```bash
pnpm exec wrangler login

# Secrets (not committed; set once per Worker)
pnpm exec wrangler secret put GLM_API_KEY
pnpm exec wrangler secret put SUPABASE_SERVICE_ROLE_KEY
pnpm exec wrangler secret put GEMINI_API_KEY
# Optional observability:
# pnpm exec wrangler secret put POSTHOG_API_KEY
# NEXT_PUBLIC_POSTHOG_KEY / NEXT_PUBLIC_SENTRY_DSN can be Worker vars (publishable)
# DESHIMOCK_ADMIN_USER_IDS — comma-separated UUIDs for /api/admin/costs
# Optional overrides:
# pnpm exec wrangler secret put GLM_MODEL
# pnpm exec wrangler secret put GLM_BASE_URL

# Public vars (safe in dashboard or wrangler.jsonc "vars")
pnpm exec wrangler secret put NEXT_PUBLIC_SUPABASE_URL
pnpm exec wrangler secret put NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
pnpm exec wrangler secret put NEXT_PUBLIC_APP_URL

pnpm deploy
```

Or set the same keys in the Cloudflare dashboard: **Workers & Pages → deshimock → Settings → Variables**.

### GitHub Actions (`.github/workflows/deploy.yml`)

Production deploy on push to `main` needs a repository secret:

| Secret | Value |
| --- | --- |
| `CF_API_TOKEN` | Cloudflare API token with **Workers Scripts** edit (and Account read) for this account |

Create at [Cloudflare API tokens](https://dash.cloudflare.com/profile/api-tokens). Local `pnpm deploy` can use `wrangler login`; CI cannot — without `CF_API_TOKEN`, Wrangler exits with “set CLOUDFLARE_API_TOKEN”.

## 4. Deploy with Cloudflare Workers Builds (Git)

1. **Workers & Pages → Create → Connect Git** → select this repo.
2. Build command: `pnpm install && pnpm run deploy`  
   Or split: build `pnpm run build:cloudflare`, deploy `pnpm exec opennextjs-cloudflare deploy` per [OpenNext CI docs](https://opennext.js.org/cloudflare/get-started).
3. Add **environment variables** for production (all keys from `.dev.vars.example`). Include secrets as encrypted variables.
4. Node version: **22** (match CI).

## 5. Custom domain

**Workers & Pages → deshimock → Settings → Domains** → add domain. Update Supabase **Site URL** and **Redirect URLs** to match.

## 6. Next.js cache on Workers

On **Node** (`pnpm dev` / `pnpm build`), the app uses Cache Components (`use cache`, `cacheTag`).

**Cloudflare builds** set `DESHIMOCK_DEPLOY_TARGET=cloudflare`, turn off `cacheComponents`, and alias `*.cache.ts` to uncached modules (`src/config/cloudflare-cache-aliases.ts`). You do **not** need R2, D1, or Durable Objects for deploy—`open-next.config.ts` uses the default OpenNext config.

Do not put a fake `database_id` in `wrangler.jsonc`; `pnpm deploy` will fail when OpenNext tries to run remote D1 setup.

## 7. Semantic cache (KV)

Production KV is bound as `SEMANTIC_CACHE` in `wrangler.jsonc`. To recreate namespaces in another account:

```bash
bash scripts/setup-kv.sh
# Paste returned ids into wrangler.jsonc (production id + preview_id)
pnpm cf-typegen
```

PR preview Workers use the preview namespace under `env.preview` in `wrangler.jsonc`.

## 8. Limits and GLM (Legacy V1 Lite)

- App caps: `src/config/limits.ts` (100 KB schema, 8 tables, **30** Pacific-day runs per user for a shared **GLM Coding Legacy Plan V1 Lite** key: ~120 prompts per 5-hour window, no weekly cap).
- Worker CPU: `wrangler.jsonc` → `limits.cpu_ms` (300000 = 5 minutes on Paid). Free tier ignores high values.
- Each generate uses one GLM call per table chunk (20 rows). Heavy runs (8 tables × 100 rows) burn the 5-hour window fast; lower `runsPerPacificDay` in `limits.ts` if you see model quota errors. Credits-based Lite (2k/5h, 10k/week) needs a lower cap than Legacy V1.

## Commands

| Command | Purpose |
|--------|---------|
| `pnpm dev` | Next.js dev server (local) |
| `pnpm preview` | Build + Wrangler dev (Workers runtime) |
| `pnpm deploy` | Build + deploy to Cloudflare |
| `pnpm build:cloudflare` | OpenNext build only |
| `pnpm cf-typegen` | Generate `cloudflare-env.d.ts` |
| `bash scripts/smoke-test.sh <origin>` | Post-deploy health/home/privacy checks |
