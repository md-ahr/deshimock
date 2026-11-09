# DeshiMock — status snapshot

**Updated:** 2026-11-09 · **Version:** 0.1.0 · **Repo:** `main` (local WIP on config/tests)

## Elevator pitch

DeshiMock helps Bangladesh developers fill staging databases in minutes: paste **SQL or Prisma** schema text, get **relational mock rows** with BD-accurate names, mobiles, districts, and NIDs, export **SQL / JSON / CSV** (zip for multiple tables). The LLM **classifies columns only**; rows come from **deterministic seeded generators** — predictable, cheap, and safe (user SQL is **never executed**).

## Product (v1 scope)

| Area | Shipped in codebase |
|------|---------------------|
| Ingest | SQL `CREATE TABLE`, Prisma paste; parse → `SchemaIr` |
| Intelligence | Heuristics + **Gemini** (`gemini-2.0-flash-lite`), semantic cache (memory + **Workers KV**) |
| Data | BD locale generators + generic types; FK ordering |
| Export | `.sql` INSERTs, JSON, per-table CSV, multi-table zip |
| Accounts | Supabase auth; saved schemas + 7-day generation history |
| Fair use | **50 runs/day** (free tier in code), **Asia/Dhaka** reset, rate limits, Turnstile hooks |
| Ops | Sentry, PostHog, structured logging, admin cost tracking (`0006`) |
| Deploy target | **Cloudflare Workers** via OpenNext |

**Out of scope for v1:** Paid checkout (bKash, SSLCommerz, Paddle).

## Engineering health

| Signal | Status |
|--------|--------|
| Vitest | **96** files, **439** tests passing |
| Production plan tasks | **01–29, 33** complete ([tasks index](./tasks/00-README.md)) |
| CI | `ci.yml` on `main` / PR (verify + `build:cloudflare` only; deploy via Cloudflare Git) |

## Production vs codebase (critical)

**Live URL:** https://deshimock.drawtheme.com/

The public site is **behind `main`**. Evidence (2026-11-09):

| Check | On `main` | Live prod |
|-------|-----------|-----------|
| Marketing quota copy | 50 runs/day, Bangladesh midnight | 30 runs, **Pacific** midnight |
| `/privacy`, `/terms` | Routes exist | **404** |
| `/api/health` | `{"status":"ok"}` | **404** |
| Worker secrets | Expect `GEMINI_API_KEY` | Stale provider secret + Supabase only (no Gemini, Turnstile, Sentry, PostHog, `NEXT_PUBLIC_APP_URL` in `wrangler secret list`) |

**Implication:** Feature and compliance work is largely **done in git**; **launch = deploy + secrets + Supabase migrations + operator QA**.

## Launch blockers (operator)

1. **Deploy** latest `main` (Cloudflare Git build or `pnpm deploy`).
2. **Rotate secrets:** set `GEMINI_API_KEY`, `NEXT_PUBLIC_APP_URL`, and recommended monitoring/abuse keys; remove any legacy provider secrets ([checklist](./LAUNCH_CHECKLIST.md)).
3. **Supabase:** apply migrations `0001`–`0006` on production project.
4. **Cloudflare:** confirm **Workers Paid** plan matches `limits.cpu_ms` (30s in `wrangler.jsonc`).
5. **Smoke / E2E / manual QA** after deploy (`scripts/smoke-test.sh`, Playwright, sign-up → generate → download).

## Stack

Next.js 16 · Tailwind / shadcn · Supabase · Gemini (`@google/genai`) · Cloudflare Workers · Vitest · Playwright

## Links

- [PRD](./PRD.md) · [Architecture](./ARCHITECTURE.md) · [Launch checklist](./LAUNCH_CHECKLIST.md) · [Deploy](./deploy-cloudflare.md) · [Runbook](./RUNBOOK.md)
