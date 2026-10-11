<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

# DeshiMock

**AI-powered mock data generator for Bangladesh developers.** Paste SQL `CREATE TABLE` or Prisma schemas → get relational rows with BD-localized data (Bengali names, 01x mobiles, districts, NIDs) → export as `.sql`, `.json`, `.csv`, or `.zip`.

Live: https://deshimock.drawtheme.com/

---

## Quick Reference

| Command                        | Purpose                             |
| ------------------------------ | ----------------------------------- |
| `pnpm dev`                     | Next.js dev server (localhost:3000) |
| `pnpm test`                    | Run Vitest tests                    |
| `pnpm test -- src/foo.test.ts` | Run specific test file              |
| `pnpm typecheck`               | TypeScript check                    |
| `pnpm lint`                    | ESLint with zero warnings           |
| `pnpm format`                  | Prettier format                     |
| `pnpm preview`                 | Cloudflare Workers local preview    |
| `pnpm deploy`                  | Deploy to Cloudflare Workers        |

---

## Stack

- **Framework:** Next.js 16 (App Router, Server Components)
- **UI:** Tailwind 4, shadcn/ui (Base UI), Geist font
- **Database:** Supabase Postgres with RLS
- **Auth:** Supabase Auth (email/password)
- **LLM:** Server-side only (Gemini API for semantic classification)
- **Generators:** Deterministic seeded Faker + BD locale code
- **Deploy:** Cloudflare Workers via OpenNext
- **Testing:** Vitest (~200 tests), Lefthook pre-commit

---

## Project Structure

```
src/
├── auth/        # Supabase client, admin client
├── config/      # limits.ts, env.ts, copy.ts (user-facing text)
├── export/      # SQL/JSON/CSV formatting, zip
├── generate/    # Main generation pipeline
├── llm/         # LLM provider abstraction, Gemini client
├── semantics/   # Column classification, caching, heuristics
├── generators/  # Deterministic seeded generators (Faker + BD)
├── locale/      # BD data validation: names, phones, districts
├── quota/       # Per-user quotas (Asia/Dhaka), inflight limits
├── relations/   # Foreign key ordering and assignment
├── schema/      # SQL/Prisma parsing to IR
└── ui/          # Server component helpers

app/
├── api/         # Route handlers (generate, history, account)
├── generate/    # Workbench page
├── history/     # History list and detail
├── login/       # Auth pages
└── ...

components/
├── ui/          # shadcn primitives (do not modify)
└── *.tsx        # Product components

docs/
├── PRD.md              # Product requirements
├── ui.md               # UI specification
├── ARCHITECTURE.md     # System architecture
├── PRODUCTION_PLAN.md  # Go-to-production roadmap
├── AGENTIC_WORKFLOW.md # How agents work here
└── tasks/              # Agent task breakdowns

.cursor/
├── rules/       # Always-on and conditional rules
├── skills/      # Repeatable workflow guides
└── hooks/       # Automation scripts
```

---

## Core Invariants

### Security: SQL is Never Executed

The app parses SQL/Prisma as text to extract table structure. **Never** call `execute_sql`, run queries with user input, or connect to user databases. This is the foundation of trust with agency customers under NDA.

### Data Flow: Schema → IR → Classification → Rows → Export

1. **Parse**: SQL/Prisma text → `SchemaIr` (tables, columns, types, FKs)
2. **Classify**: IR → LLM classifies columns → closed semantic enum (cached by schema hash)
3. **Generate**: Semantics → deterministic seeded generators (Faker + BD locale)
4. **Assign**: Code assigns PKs and FKs in topological order
5. **Export**: Rows → SQL INSERTs, JSON, CSV

### Locale: Bangladesh First

- Names: Latin-script Bengali (`Fatema Akter`, not `John Smith`)
- Phones: 11 digits, prefix `017`/`018`/`019`
- NID: 10, 13, or 17 digits
- Districts: Official 64 from `src/locale/districts.ts`
- Currency: BDT numeric; `৳` only in display
- Timezone: Asia/Dhaka for user-facing dates

### Testing: TDD with Vitest

Behavior changes start with one failing test, then minimum code. The `stop` hook re-runs related tests automatically. See `.cursor/skills/deshimock-tdd/SKILL.md`.

---

## Agent Guidelines

### Rules and Skills

1. Read `.cursor/rules/deshimock.mdc` (always applied)
2. Load relevant rules via `globs` or `alwaysApply`
3. Use skills for repeatable workflows (generation, UI, testing)
4. Follow `docs/ui.md` for any screen changes

### What Agents Should Do

- Write tests first for behavior changes
- Keep changes minimal and focused
- Use existing patterns from the codebase
- Validate BD data passes locale checks
- Never expose secrets to client or logs

### What Agents Should NOT Do

- Execute SQL from user input
- Add new dependencies without justification
- Modify `components/ui/*` (shadcn primitives)
- Skip tests for behavior changes
- Put secrets in client-visible code
- Use LLM for row data generation (classification only, generators are deterministic)

---

## Key Files

| File                         | Purpose                                 |
| ---------------------------- | --------------------------------------- |
| `src/config/limits.ts`       | Quotas, timeouts, model config          |
| `src/config/env.ts`          | Environment variable validation         |
| `src/generate/run.ts`        | Main generation orchestration           |
| `src/llm/provider.ts`        | LLM provider interface                  |
| `src/semantics/classify.ts`  | Column semantic classification          |
| `src/generators/registry.ts` | Semantic → generator mapping            |
| `src/locale/bd.ts`           | BD data validation and repair           |
| `src/schema/parse.ts`        | SQL/Prisma parsing entry point          |
| `src/relations/keys.ts`      | FK ordering algorithm                   |
| `app/api/generate/route.ts`  | Generation API endpoint                 |
| `docs/PRD.md`                | Product requirements (source of truth)  |
| `docs/ui.md`                 | UI specification                        |
| `docs/tasks/`                | Agent task breakdown                    |

---

## Environment Variables

Server-only (never prefix with `NEXT_PUBLIC_`):

| Variable                    | Required | Purpose                      |
| --------------------------- | -------- | ---------------------------- |
| `GEMINI_API_KEY`            | Yes      | Gemini API key (billing)     |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes      | Supabase admin access        |

Public:

| Variable                               | Required | Purpose                          |
| -------------------------------------- | -------- | -------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | Yes      | Supabase project URL             |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes      | Supabase anon key                |
| `NEXT_PUBLIC_APP_URL`                  | Yes      | Canonical origin for auth emails |

---

## Common Tasks

### Add a New BD Data Type

Use the `deshimock-semantic` skill. Summary:

1. Add semantic type to `src/semantics/types.ts`
2. Add heuristic pattern to `src/semantics/heuristics.ts`
3. Add generator to `src/generators/bd.ts`
4. Register in `src/generators/registry.ts`
5. Add validator to `src/locale/bd.ts`
6. Write tests in `src/generators/bd.test.ts`

### Add an Export Format

Use the `deshimock-export` skill. Summary:

1. Add formatter to `src/export/format.ts`
2. Update `src/export/zip.ts` if multi-file
3. Add download button to `components/download-bar.tsx`
4. Write tests in `src/export/format.test.ts`

### Add a Database Migration

Use the `deshimock-migration` skill. Summary:

1. Create `supabase/migrations/NNNN_description.sql`
2. Document in migration file header
3. Do NOT execute via agent — operator applies manually
4. Update relevant TypeScript types

### Deploy to Production

Use the `deshimock-deploy` skill. Summary:

1. Verify tests pass: `pnpm test`
2. Verify build: `pnpm build:cloudflare`
3. Set secrets: `wrangler secret put KEY_NAME`
4. Deploy: `pnpm deploy`
5. Verify smoke test on production URL

---

## Documentation

| Document                    | Purpose                                |
| --------------------------- | -------------------------------------- |
| `docs/PRD.md`               | Product requirements, model boundaries |
| `docs/ui.md`                | UI specification, component contracts  |
| `docs/ARCHITECTURE.md`      | System architecture, ADRs              |
| `docs/PRODUCTION_PLAN.md`   | Roadmap to production                  |
| `docs/AGENTIC_WORKFLOW.md`  | How to work with agents                |
| `docs/deploy-cloudflare.md` | Cloudflare Workers deployment          |

---

## Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add district autocomplete
fix: repair phone validation for 019 prefix
chore: update dependencies
docs: add architecture decision record
refactor: extract semantic classification
test: add edge cases for NID validation
```

Commitlint enforces this in pre-commit hooks.
