# Deploy DeshiMock on Cloudflare Workers

DeshiMock runs on Cloudflare via [OpenNext](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`). Supabase stays your database and auth provider; GLM runs from the Worker using server secrets.

## Prerequisites

- Cloudflare account (Workers **Paid** recommended for longer `/api/generate` runs; see `limits.cpu_ms` in `wrangler.jsonc`).
- Supabase project with migrations applied (`supabase/migrations/`).
- GLM Coding Plan API key (`GLM_API_KEY`).
- Node.js ≥ 20.9, pnpm ≥ 11.

## 1. Supabase

1. Run migrations on the Supabase project (SQL editor or `supabase db push`).
2. In **Authentication → URL configuration**, set:
   - **Site URL**: `https://<your-worker>.<your-subdomain>.workers.dev` (or your custom domain).
   - **Redirect URLs**: same origin plus `/auth/confirm`, `/reset-password`, etc.
3. Copy **Project URL**, **publishable key**, and **service role key** (server only).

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
# Optional overrides:
# pnpm exec wrangler secret put GLM_MODEL
# pnpm exec wrangler secret put GLM_BASE_URL

# Public vars (safe in dashboard or wrangler.jsonc "vars")
pnpm exec wrangler secret put NEXT_PUBLIC_SUPABASE_URL
pnpm exec wrangler secret put NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

pnpm deploy
```

Or set the same keys in the Cloudflare dashboard: **Workers & Pages → deshimock → Settings → Variables**.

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

## 7. Limits and GLM Lite

- App caps: `src/config/limits.ts` (100 KB schema, 8 tables, etc.).
- Worker CPU: `wrangler.jsonc` → `limits.cpu_ms` (300000 = 5 minutes on Paid). Free tier ignores high values.
- GLM Lite: parallel per-table calls can hit quota; use fewer tables/rows if you see model quota errors.

## Commands

| Command | Purpose |
|--------|---------|
| `pnpm dev` | Next.js dev server (local) |
| `pnpm preview` | Build + Wrangler dev (Workers runtime) |
| `pnpm deploy` | Build + deploy to Cloudflare |
| `pnpm build:cloudflare` | OpenNext build only |
| `pnpm cf-typegen` | Generate `cloudflare-env.d.ts` |
