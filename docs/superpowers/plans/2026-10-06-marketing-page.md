# Marketing Page Implementation Plan

> **For agentic workers:** Implement task-by-task with DeshiMock TDD. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Public marketing on `/`; move the workbench to `/generate`.

**Architecture:** `routes.workbench` is `/generate`. The auth gate leaves `/` open. `MarketingPage` streams session chrome behind Suspense. Copy lives in `src/config/copy.ts`.

**Tech Stack:** Next.js 16 App Router, Vitest, existing tokens and shadcn primitives.

## Global Constraints

- Pages import `components/*` only. No control markup in `app/**/page.tsx`.
- No `cookies()` in page files. Session uses `'use cache: private'`.
- Stay on the current branch. Do not execute pasted SQL.
- One failing Vitest per behavior, then minimum code.

---

### Task 1: Routes and gate

**Files:**
- Create: `src/config/routes.ts`
- Modify: `src/auth/gate.ts`, `src/auth/gate.test.ts`, `src/ui/header-nav.ts`, `src/ui/header-nav.test.ts`, `src/config/copy.ts`, `src/config/copy.test.ts`

- [ ] Add `/generate` as the workbench path, leave `/` public, redirect signed-in auth pages to `/generate`.

---

### Task 2: Marketing copy, sample, session helper

**Files:**
- Create: `src/ui/marketing.ts`, `src/ui/marketing.test.ts`
- Modify: `src/config/copy.ts`, `src/config/copy.test.ts`

- [ ] Lock marketing sentences, fixture row, and private session helper.

---

### Task 3: Pages and components

**Files:**
- Create: `components/marketing-page.tsx`, `components/marketing-header.tsx`, `app/generate/page.tsx`
- Modify: `app/page.tsx`, `components/auth-form.tsx`, `components/history-table.tsx`, `components/app-header.tsx`, `src/ui/cache-tags.test.ts`, `docs/ui.md`, `.cursor/rules/ui.mdc`, `.cursor/rules/next-app.mdc`

- [ ] Mount marketing on `/`, workbench on `/generate`, send post-login and history Generate to `/generate`.
