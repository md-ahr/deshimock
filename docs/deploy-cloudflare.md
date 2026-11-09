# Deploy DeshiMock on Cloudflare Workers

DeshiMock runs on Cloudflare via [OpenNext](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`). Supabase stays your database and auth provider; **Gemini** runs from the Worker using server secrets.

## Prerequisites

- Cloudflare account (Workers **Paid** recommended for longer `/api/generate` runs; see `limits.cpu_ms` in `wrangler.jsonc`).
- Supabase project with migrations applied (`supabase/migrations/`).
- Google **Gemini** API key (`GEMINI_API_KEY`).
- Node.js ≥ 20.9, pnpm ≥ 11.

## 1. Supabase

1. Run migrations on the Supabase project in order (`supabase/migrations/0001` … `0007`). Latest: `0007_supabase_cleanup.sql` drops legacy `generation_history.region` and unused slot-concurrency artifacts. Use the SQL editor, `supabase db push`, or operator MCP `apply_migration`.
2. In **Authentication → URL configuration**, set:
   - **Site URL**: `https://<your-worker>.<your-subdomain>.workers.dev` (or your custom domain). Do not leave `http://localhost:3000` here in production.
   - **Redirect URLs**: same origin plus `/auth/confirm` (and paths under it, e.g. `https://…/auth/confirm?next=/generate`).
3. Set **`NEXT_PUBLIC_APP_URL`** on the Worker to that same origin (no trailing slash). Sign-up and password-reset emails use it so links never point at localhost.
4. Copy **Project URL**, **publishable key**, and **service role key** (server only).
5. **Auth emails (Resend + Send Email hook).** Free-tier Supabase blocks custom built-in templates; production uses the hook at `POST /api/auth/send-email` with HTML from `src/auth/email-templates.ts`.

   1. [Resend](https://resend.com) — domain `drawtheme.com` verified; create an API key.
   2. Worker secrets: `RESEND_API_KEY`, `SEND_EMAIL_HOOK_SECRET` (from Supabase **Authentication → Hooks → Send email**; copy the `v1,whsec_…` value exactly).
   3. Hook URL: `https://<your-domain>/api/auth/send-email` (same origin as `NEXT_PUBLIC_APP_URL`).
   4. Optional: `AUTH_EMAIL_FROM` (default `DeshiMock <noreply@drawtheme.com>`).

   Local Supabase (`supabase start`) still uses `supabase/config.toml` → Mailpit (**54324**). `pnpm sync:auth-emails` only applies on paid/custom-SMTP projects; hosted free tier uses the hook instead.

## 2. Local Workers preview

```bash
cp .dev.vars.example .dev.vars
# Fill GEMINI_API_KEY, NEXT_PUBLIC_SUPABASE_*, SUPABASE_SERVICE_ROLE_KEY

pnpm install
pnpm preview
```

Open the URL Wrangler prints. Use this to verify login, generate, history, and downloads before deploying.

Day-to-day UI work can still use `pnpm dev` (Node). `next.config.ts` calls `initOpenNextCloudflareForDev()` so bindings behave correctly when you need them.

## 3. Production deploy (Cloudflare Git — recommended)

GitHub **CI** (`.github/workflows/ci.yml`) only typechecks, tests, and runs `build:cloudflare`. It does **not** deploy and does **not** need a `CF_API_TOKEN` repository secret.

Wire production deploy in the Cloudflare dashboard:

1. **Workers & Pages** → your Worker (or **Create** → **Connect to Git**) → link the GitHub repo and branch **`main`**.
2. **Build configuration**
   - **Root directory:** repository root
   - **Build command:** `pnpm install --frozen-lockfile && pnpm run deploy`
   - **Deploy command:** leave empty when the build command already runs `opennextjs-cloudflare deploy` via `pnpm deploy`
   - **Node.js version:** **22**
3. **Variables and secrets** — copy everything from `.dev.vars.example` (Supabase, `GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_APP_URL`, optional Turnstile/Sentry/PostHog). Use encrypted types for secrets.
4. Trigger a build from the dashboard or push to `main` (after Git is connected).

The Worker can show **“not connected to Git”** until step 1 is done; that is unrelated to GitHub Actions.

## 4. Manual deploy (your machine)

```bash
pnpm exec wrangler login

# Secrets (once per Worker) — or set in Workers → Settings → Variables
pnpm exec wrangler secret put GEMINI_API_KEY
pnpm exec wrangler secret put SUPABASE_SERVICE_ROLE_KEY
pnpm exec wrangler secret put RESEND_API_KEY
pnpm exec wrangler secret put SEND_EMAIL_HOOK_SECRET
# …see .env.example / .dev.vars.example

pnpm deploy
```

Use this for hotfixes when you are not waiting on a Cloudflare Git build.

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

## 8. Limits and Gemini quotas

- App caps: `src/config/limits.ts` (schema size, tables, **50** runs/day free tier in code, row limits, Gemini abort/token budgets).
- Worker CPU: `wrangler.jsonc` → `limits.cpu_ms` (300000 = 5 minutes on Paid). Free tier ignores high values.
- Each generate uses Gemini for **column classification** (one compact call per table, parallel across tables). Tune `quotaTiers` and rate limits if you hit **429** from Google or app quotas.

## Commands

| Command | Purpose |
|--------|---------|
| `pnpm dev` | Next.js dev server (local) |
| `pnpm preview` | Build + Wrangler dev (Workers runtime) |
| `pnpm deploy` | Build + deploy to Cloudflare |
| `pnpm build:cloudflare` | OpenNext build only |
| `pnpm cf-typegen` | Generate `cloudflare-env.d.ts` |
| `bash scripts/smoke-test.sh <origin>` | Post-deploy health/home/privacy checks |
