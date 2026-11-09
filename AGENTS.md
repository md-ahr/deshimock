<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# DeshiMock

**AI-powered mock data generator for Bangladesh developers.** Paste SQL `CREATE TABLE` or Prisma schemas → relational rows with BD-localized data (Bengali names, 01x mobiles, districts, NIDs) → export as `.sql`, `.json`, `.csv`, or `.zip`.

Live: https://deshimock.drawtheme.com/

**Agents:** Core constraints live in `.cursor/rules/deshimock.mdc` (always on). For modes, TDD loop, hooks, and review checklists, read **[`docs/AGENTIC_WORKFLOW.md`](docs/AGENTIC_WORKFLOW.md)**. For production-sized work items, see **[`docs/tasks/00-README.md`](docs/tasks/00-README.md)**.

---

## Quick reference

| Command                             | Purpose                                                           |
| ----------------------------------- | ----------------------------------------------------------------- |
| `pnpm dev`                          | Next.js dev server (localhost:3000)                               |
| `pnpm test`                         | Vitest (all tests)                                                |
| `pnpm test -- src/foo.test.ts`      | Single test file                                                  |
| `pnpm typecheck`                    | TypeScript                                                        |
| `pnpm lint` / `pnpm lint:fix`       | ESLint (zero warnings)                                            |
| `pnpm format` / `pnpm format:check` | Prettier                                                          |
| `pnpm build:cloudflare`             | OpenNext build for Workers                                        |
| `pnpm preview`                      | Local Workers preview                                             |
| `pnpm deploy`                       | Deploy to Cloudflare Workers                                      |
| `pnpm sync:auth-emails`             | Write `supabase/templates` + hosted PATCH (paid/custom SMTP only) |
| `POST /api/auth/send-email`         | Production auth mail via Resend when Send Email hook is enabled   |

Node ≥20.9, pnpm ≥11 (`package.json` `engines`).

---

## Stack

| Layer   | Choice                                                                             |
| ------- | ---------------------------------------------------------------------------------- |
| App     | Next.js 16 App Router, Server Components                                           |
| UI      | Tailwind 4, shadcn/ui (Base UI), Geist                                             |
| Data    | Supabase Postgres + Auth (RLS)                                                     |
| LLM     | Server-side only — **Gemini** (`GEMINI_API_KEY`, classification / hybrid pipeline) |
| Rows    | Deterministic seeded generators + BD locale (`src/locale/`)                        |
| Deploy  | Cloudflare Workers via OpenNext                                                    |
| Quality | Vitest (67 files, ~146 tests), Lefthook pre-commit                                 |

---

## Pipeline (do not break)

1. **Parse** — SQL/Prisma text → `SchemaIr` (never execute user SQL)
2. **Classify** — column semantics (heuristics + LLM), cached by schema hash
3. **Generate** — semantics → seeded generators (not LLM row text)
4. **Assign** — PKs/FKs in topological order
5. **Export** — SQL INSERTs, JSON, CSV, zip

Never execute user SQL. ESLint rule `deshimock/no-execute-sql` blocks `execute_sql`, bare `rpc`, `raw`, `query`, and `exec` in application code.

BD locale rules: names, phones, NID, districts, BDT — see `.cursor/rules/bd-locale.mdc` and `src/locale/`.

---

## Repository map

```
src/           # Domain: schema, semantics, generate, export, locale, quota, auth helpers
app/           # Routes and API handlers
components/    # Product UI (not components/ui/* — shadcn primitives)
docs/          # PRD, architecture, UI spec, agent workflow, tasks/
.cursor/       # rules/, skills/, hooks/ — agent automation
supabase/      # Migrations (operator applies; agents author SQL only)
```

---

## Cursor: rules, skills, hooks

### Rules (`.cursor/rules/*.mdc`)

| Rule                   | When loaded                         | Topic                            |
| ---------------------- | ----------------------------------- | -------------------------------- |
| `deshimock.mdc`        | Always                              | Invariants, TDD, key doc links   |
| `security.mdc`         | `src/**`, `app/api/**`              | No SQL exec, secrets, validation |
| `llm.mdc`              | `src/llm/**`, `src/semantics/**`, … | Prompts, JSON, providers         |
| `route-handlers.mdc`   | `app/api/**`                        | Auth, payloads, errors           |
| `next-app.mdc`         | `app/**`                            | App Router patterns              |
| `ui.mdc`, `shadcn.mdc` | `app/**`, `components/**`           | `docs/ui.md`, primitives         |
| `testing.mdc`          | `**/*.test.ts`                      | Vitest conventions               |
| `bd-locale.mdc`        | On demand                           | BD formats                       |
| `supabase.mdc`         | On demand                           | Auth, history, RLS               |
| `cloudflare.mdc`       | Wrangler / OpenNext files           | Workers limits, deploy           |

### Skills (`.cursor/skills/*/SKILL.md`)

| Skill                       | Use for                       |
| --------------------------- | ----------------------------- |
| `deshimock-tdd`             | Any behavior change           |
| `deshimock-ui`              | Screens per `docs/ui.md`      |
| `deshimock-next`            | Routes, layouts, handlers     |
| `deshimock-generate`        | Ingest, pipeline, exports     |
| `deshimock-gemini`          | Gemini client / JSON contract |
| `deshimock-semantic`        | New semantic + generator      |
| `deshimock-generator-tests` | Generator test patterns       |
| `deshimock-export`          | New export formats            |
| `deshimock-supabase`        | Auth, history, client         |
| `deshimock-migration`       | Supabase migration files      |
| `deshimock-shadcn`          | New shadcn primitives         |
| `deshimock-deploy`          | Cloudflare release            |
| `deshimock-debug`           | Production issues             |

Invoke by name in the prompt, e.g. “Follow the `deshimock-semantic` skill.”

### Hooks (`.cursor/hooks.json`)

| Hook                  | Role                                               |
| --------------------- | -------------------------------------------------- |
| `block-secrets.mjs`   | Block reads/edits of `.env*` / `.dev.vars*`        |
| `block-dangerous.mjs` | Block destructive shell patterns                   |
| `format-lint.mjs`     | Prettier + ESLint on edited files                  |
| `verify-stop.mjs`     | Typecheck + targeted tests on agent stop (loop ≤3) |

Docs-only changes: `touch .cursor/skip-test-loop` (see AGENTIC_WORKFLOW).

---

## Key files

| Path                         | Role                                                   |
| ---------------------------- | ------------------------------------------------------ |
| `src/config/env.ts`          | Server env validation (blocks `NEXT_PUBLIC_*` secrets) |
| `src/config/limits.ts`       | Quotas, timeouts, models                               |
| `src/schema/parse.ts`        | SQL/Prisma → IR                                        |
| `src/semantics/classify.ts`  | Column classification                                  |
| `src/generators/registry.ts` | Semantic → generator                                   |
| `src/generate/run.ts`        | Generation orchestration                               |
| `src/locale/bd.ts`           | BD validation/repair                                   |
| `src/relations/keys.ts`      | FK ordering                                            |
| `app/api/generate/route.ts`  | Generate API                                           |
| `docs/PRD.md`                | Product source of truth                                |
| `docs/ui.md`                 | UI contracts                                           |

---

## Environment variables

Validated in `src/config/env.ts` and documented in `.env.example`. **Never** put API keys in `NEXT_PUBLIC_*`.

| Variable                               | Required | Notes                                                              |
| -------------------------------------- | -------- | ------------------------------------------------------------------ |
| `GEMINI_API_KEY`                       | Yes      | Gemini API (`src/llm/gemini-client.ts`, `/api/generate`)           |
| `NEXT_PUBLIC_SUPABASE_URL`             | Yes      |                                                                    |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes      | Anon key                                                           |
| `SUPABASE_SERVICE_ROLE_KEY`            | Yes      | Server only                                                        |
| `NEXT_PUBLIC_APP_URL`                  | Auth     | Canonical origin for email links (see `docs/deploy-cloudflare.md`) |

Workers secrets: `docs/deploy-cloudflare.md` and `deshimock-deploy` skill.

---

## Common tasks (pointers)

| Goal               | Skill / doc                                                                       |
| ------------------ | --------------------------------------------------------------------------------- |
| New BD data type   | `deshimock-semantic`                                                              |
| New export format  | `deshimock-export`                                                                |
| DB schema change   | `deshimock-migration` (do not run SQL on user paste; operator applies migrations) |
| Ship to production | `deshimock-deploy`                                                                |
| UI change          | `docs/ui.md` + `deshimock-ui`                                                     |

---

## Documentation index

| Document                    | Purpose                               |
| --------------------------- | ------------------------------------- |
| `docs/PRD.md`               | Requirements, model boundaries        |
| `docs/ARCHITECTURE.md`      | System design, ADRs                   |
| `docs/ui.md`                | Workbench UI spec                     |
| `docs/PRODUCTION_PLAN.md`   | Roadmap                               |
| `docs/AGENTIC_WORKFLOW.md`  | Agent modes, hooks, review checklist  |
| `docs/deploy-cloudflare.md` | Workers deploy                        |
| `docs/tasks/00-README.md`   | Phased production tasks (01–33)       |
| `docs/superpowers/`         | Archived plans/specs (reference only) |

---

## Commits

[Conventional Commits](https://www.conventionalcommits.org/); subject ≤50 chars. Examples: `feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`. Commitlint via Lefthook.
