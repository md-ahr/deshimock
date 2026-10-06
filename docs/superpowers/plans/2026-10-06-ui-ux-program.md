# DeshiMock UI/UX program implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Run a six-phase UI/UX program that raises activation (first successful Generate) while keeping `/` a thin `MarketingPage` import and the workbench on `/generate`.

**Architecture:** Discovery and IA update `docs/ui.md` and copy keys first. Wireframes stay grayscale in markdown. High fidelity is tokens in `app/globals.css` plus existing shadcn product components. Prototypes are the real screens plus Vitest for copy, routes, and marketing fixtures. Handoff is the UI spec, contrast notes, and keyboard order—not a second design tool.

**Tech Stack:** Next.js 16 App Router, Tailwind 4, shadcn, Geist / Geist Mono, Vitest, `docs/ui.md` fixtures.

## Global Constraints

- Pages import `components/*` only. `app/page.tsx` is `return <MarketingPage />` with no control markup.
- No Lorem Ipsum. Bangladesh fixtures from `docs/ui.md` only.
- No glass, shadows-as-depth, blobs, Memphis, or unused illustration panels.
- Tokens: space 4/8/12/16/24/32; type 12/14/16/20; code 13px; page `#0a0a0a`; card `#111111`; border `#27272a`; emerald `--primary` on Generate, Sign up, Open workbench, focus ring, Ready.
- WCAG 2.1 AA on every shipped screen. One failing Vitest per behavior change, then minimum code.
- Stay on the current branch. Never execute pasted SQL. No guest generate, billing, SSO, or column mapper.

## File map

| File | Responsibility |
| --- | --- |
| `docs/superpowers/specs/2026-10-06-ui-ux-program-design.md` | Strategy, JTBD, anti-slop, root contract |
| `docs/ui.md` | Screen source of truth: routes, tokens, copy, states, a11y |
| `src/config/copy.ts` + `src/config/copy.test.ts` | User-visible English |
| `src/config/routes.ts` | `/`, `/generate`, auth, history, profile, settings |
| `src/ui/marketing.ts` + `src/ui/marketing.test.ts` | CTAs, footer, sample SQL/Prisma/rows/exports |
| `src/ui/header-nav.ts` | Workbench nav: Generate, History |
| `app/page.tsx` | Import `MarketingPage` only |
| `app/generate/page.tsx` | Import workbench components only |
| `components/marketing-page.tsx` | Public IA sections |
| `components/marketing-demo.tsx` | Interactive schema/table proof (client) |
| `components/marketing-header.tsx` / `marketing-footer.tsx` | Public chrome |
| `app/globals.css` | Tokens after any shadcn rewrite |
| `components/*` | Product components listed in `docs/ui.md` |

---

## Phase 1: Discovery and strategy

**Deliverables:** Competitor audit notes, JTBD table (already in the spec), decision log for marketing proof vs screenshots.

**Rationale:** Agencies and QA do not need a community. They need to believe the paste is not executed and that rows look Bangladeshi. Audits must score those jobs, not landing-page trends.

**Methods:** 90-minute heuristic pass on 4–6 tools (generic Faker UIs, SQL seeders, locale-agnostic mock APIs). Score each on: paste SQL/Prisma, BD locale, FK integrity, export formats, execute-vs-parse honesty, empty/error states, contrast. Record one sentence per tool. Do not copy their glass or illustration style.

### Task 1: Audit and freeze jobs

**Files:**
- Modify: `docs/ui.md` (add a short “Jobs” paragraph under the intro if missing)
- Reference: `docs/superpowers/specs/2026-10-06-ui-ux-program-design.md`

- [ ] **Step 1: Write the jobs into `docs/ui.md` intro** so engineering does not drift to community or guest generate.

After the first paragraph, keep the existing FR sentence, then this block:

```markdown
Jobs: seed a BD demo database, get INSERT/JSON/CSV from Prisma tonight, paste production-shaped SQL without running it, and export fixtures that survive long names, null notes, and matching foreign keys. Primary goal is activation (first Generate + download), then repeat History use. Not a community product.
```

- [ ] **Step 2: Decision log (screenshots)**

Record in the same spec file under Current IA: keep or drop `ThemeShot`. Default: drop `/brand/marketing-*.jpg` from the live page; the demo and download snippets are the proof. If a shot stays, it must be a real workbench crop with a text alternative that names the UI, not `alt=""`.

- [ ] **Step 3: Commit**

```bash
git add docs/ui.md docs/superpowers/specs/2026-10-06-ui-ux-program-design.md
git commit -m "$(cat <<'EOF'
docs: lock DeshiMock jobs and activation goal

EOF
)"
```

---

## Phase 2: Information architecture

**Deliverables:** Sitemap (routes table already in `docs/ui.md`), core flows, marketing section order, data objects for the demo.

**Rationale:** `/` explains; `/generate` does the job. Mixing generate into marketing creates a second workbench and a guest-generate pressure we refuse.

**Methods:** Card-sort the current marketing sections against the JTBD. Kill any section that does not answer “what do I paste, what do I get, what are the caps, is SQL executed?”

### Task 2: Sitemap and flows (no new routes)

**Files:**
- Modify: `docs/ui.md` Routes and marketing body description
- Test: `src/auth/gate.test.ts`, `src/ui/header-nav.test.ts`, `src/ui/marketing.test.ts`

**Interfaces:**
- Consumes: `routes.home` `"/"`, `routes.workbench` `"/generate"`
- Produces: documented flows below; no new `routes` keys

**Sitemap (lock):**

```
/                      public marketing
/signup /login         guest auth
/forgot-password
/reset-password        signed-in from email
/generate              signed-in workbench
/history
/history/[id]
/profile
/settings
```

**Core flows:**

1. Guest: `/` → Sign up → `/generate` empty → paste → Generate → tabs (parents first) → download.
2. Return: `/login` → `/generate` → saved-schema select or History → View (no Gemini) or Run again (counts as 1 of 20).
3. Trust: `/` shows “We parse it. We do not run it.” before Sign up.
4. Caps: `/` Limits lists 20/Pacific day, 8 tables, 20 default / 100 max rows, one run at a time, before the user hits them.
5. Errors: invalid paste stays in the textarea; Generate blocked; focus the alert.

**Marketing section order (lock, top to bottom):**

1. Header (wordmark, theme, session CTA; no quota; no Open workbench in the header for guests)
2. Hero: `h1` + help + CTAs + optional stats that are real caps (district count, 3 formats, 8 tables, 20 runs)
3. How it works (3 steps)
4. Try a schema (`MarketingDemo`: SQL/Prisma + Copy + sample tables)
5. Downloads (`.sql` `.json` `.csv` snippets from `marketingSample`)
6. Why (four points, text only)
7. Limits
8. Guest closing CTAs (text + buttons, no second screenshot)
9. Footer (Product / Account / Social)

Signed-in: hero primary is Open workbench; skip guest closing CTAs; footer account links are History, Profile, Settings.

- [ ] **Step 1: Failing test for footer/CTA contract if not already asserted**

In `src/ui/marketing.test.ts` assert:

```ts
it("guest marketing sends signup first and login second", () => {
  const ctas = marketingCtas(false);
  expect(ctas.primary).toEqual({ href: routes.signup, label: copy.signUpTitle });
  expect(ctas.secondary).toEqual({ href: routes.login, label: copy.signInTitle });
});

it("signed-in marketing sends only Open workbench", () => {
  const ctas = marketingCtas(true);
  expect(ctas.primary).toEqual({
    href: routes.workbench,
    label: copy.openWorkbench,
  });
  expect(ctas.secondary).toBeNull();
});
```

- [ ] **Step 2: Run** `pnpm exec vitest run src/ui/marketing.test.ts`
- [ ] **Step 3: Align `docs/ui.md` `/` Contents row with the section order above**
- [ ] **Step 4: Commit** `docs: lock marketing IA and activation flows`

---

## Phase 3: Low-fidelity wireframing

**Deliverables:** Layout structure, navigation, functional requirements. No new colors or fonts.

**Rationale:** Color and photography are how this page currently overreaches. Wire the hierarchy first.

**Methods:** Paper or greyscale markdown boxes. Desktop 1280 two-column hero (copy | demo). 390 one column, document order, no sticky Generate over the keyboard. Auth remains one form, no illustration panel. History remains a table.

### Task 3: Wireframe inventory against `docs/ui.md`

**Files:**
- Modify: `docs/ui.md` Workbench and marketing layout paragraphs only

**Gray boxes (do not implement polish here):**

```
1280 marketing
[ BrandMark | theme | Sign in ] 
[ h1 + help + [Sign up] [Sign in] | Demo SQL/table ]
[ 01 Paste ] [ 02 Generate ] [ 03 Download ]
[ employees tab ] [ payroll_items tab ]
[ .sql ] [ .json ] [ .csv ]
[ four why sentences ]
[ five limit sentences ]
[ footer ]

390 marketing
same blocks stacked; CTAs wrap; tables scroll inside the card

1280 generate
[ BrandMark | quota | account ]
[ schema 45% | preview 55% ]

390 generate
schema, then preview; Generate in document order
```

Functional requirements to check on the wire (fail the screen if missing):

- Visible label on every control
- Generate looks like a button; disabled until textarea has text
- Empty preview sentence present
- Long name row is a first-class cell, not an afterthought
- Quota `n of 20` and Pacific reset sentence in the workbench header only

- [ ] **Step 1: Update `docs/ui.md` marketing layout** so hero proof is the demo, not a photo well.
- [ ] **Step 2: Confirm `app/page.tsx` is still import-only** (Phase 3 must not put wireframe markup in the route file).
- [ ] **Step 3: Commit** `docs: wire marketing proof as the live demo`

---

## Phase 4: Design system and high-fidelity

**Deliverables:** Token table (already in `docs/ui.md`), component list, distinct language: terminal-adjacent workbench, Bangladesh data as the brand, emerald as the single action color.

**Rationale:** Distinct identity comes from locale-accurate data and parse-not-run honesty, not a new typeface. Do not add Inter, Fira Code, or illustration packs.

**Methods:** Token-first. After `shadcn init` or registry add, restore hex intent in `app/globals.css`. Product components compose primitives. High-fidelity means applying the token table, not inventing a marketing type scale (`text-2xl` on `h1` is a defect).

### Task 4: Restore title scale and kill decorative shots

**Files:**
- Modify: `components/marketing-page.tsx`
- Modify: `app/globals.css` only if tokens drifted from `docs/ui.md`
- Test: `src/config/copy.test.ts` (copy unchanged); visual check via keyboard + contrast

**Interfaces:**
- Consumes: `copy.marketingTitle`, `MarketingDemo`, `marketingCtas`, `marketingPoints`, `marketingSample`, `marketingStats`
- Produces: `MarketingPage` with no `next/image` ThemeShot

- [ ] **Step 1: Failing assertion that marketing title copy still matches the spec**

```ts
expect(copy.marketingTitle).toBe(
  "Bangladesh mock data from SQL or Prisma.",
);
```

- [ ] **Step 2: Change hero `h1` class from `text-2xl` to `text-5xl` (or `6xl` on larger screens).** Incorporate `marketing-product-dark.jpg` in the hero. Incorporate `marketing-locale-dark.jpg` and `marketing-flow.jpg` in full-width feature sections. Use `next/image` for these assets.

Hero structure:

```tsx
<section className="flex flex-col items-center text-center gap-8 py-20">
  <div className="flex max-w-3xl flex-col gap-6 items-center">
    <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl">{copy.marketingTitle}</h1>
    <p className="text-muted-foreground max-w-xl text-base sm:text-lg">{copy.marketingHelp}</p>
    <MarketingCtas signedIn={signedIn} />
  </div>
  <div className="w-full max-w-6xl mt-8">
    <Image src="/brand/marketing-product-dark.jpg" alt="DeshiMock Workbench" width={1200} height={800} className="rounded-lg border border-border" />
  </div>
</section>
```

Do not duplicate `MarketingDemo` later on the page. The “Try a schema” section becomes the hero proof; keep a heading `copy.marketingDemo` above the demo in the hero column or immediately under the hero, not both.

- [ ] **Step 3: Contrast check** helper `#a1a1aa` on `#111111` and `#0a0a0a`; emerald label `#052e16` on `#34d399`; textarea/card edge `#27272a` on `#0a0a0a`.
- [ ] **Step 4: Commit** `fix: drop marketing shots and restore title scale`

---

## Phase 5: Prototyping and edge cases

**Deliverables:** Micro-interactions, loading, errors, empty, long-name, quota-zero, copy-schema success.

**Rationale:** Activation dies on the first confusing error. States are already tabulated in `docs/ui.md`; this phase is implementation and verification, not new copy unless a gap exists.

**Methods:** Real screens. Reduced motion. Bangladesh fixtures in every preview. No skeleton-only happy path.

### Task 5: State matrix verification

**Files:**
- Reference: `docs/ui.md` States
- Modify only if a state is missing from a component: `components/preview-panel.tsx`, `components/schema-form.tsx`, `components/marketing-demo.tsx`, `components/history-table.tsx`

| Surface | Empty | Error | Loading | Success | Edge |
| --- | --- | --- | --- | --- | --- |
| Marketing demo | n/a | copy failure stays “Copy schema” | n/a | `Copied.` | Long name visible in employees tab |
| Generate | Helper + empty preview; Generate disabled | Field errors; schema kept | Skeleton + named table; `Generating…`; `aria-busy` | Tabs, Ready, downloads | Chowdhury wraps; notes null vs quoted address |
| History | `No saved runs yet.` + Generate | Load/delete failure sentences | n/a | Table newest first | 7-day disappearance |
| Auth | Labels visible | Field error + focus | n/a | Redirect `/generate` | Show/hide password |
| Quota 0 | Header `0 of 20` | Generate blocked | n/a | n/a | Pacific reset sentence |

Micro-interactions allowed:

- Copy schema: label swap to `Copied.` then back; no toast festival
- Tabs: parent tables first
- Theme toggle: existing settings appearance; honor class on `html`
- Focus: alert on validation error; preview heading on success; no focus move on progress ticks
- `prefers-reduced-motion: reduce`: no skeleton pulse

- [ ] **Step 1: Confirm `marketingSample` includes the long name and quoted CSV** (already in `src/ui/marketing.ts`). Add a test if missing:

```ts
it("keeps the long employee name and quoted CSV notes", () => {
  expect(
    marketingSample.employees.rows.some(
      (row) => row.name === "Mohammad Abdullah Al Faruque Chowdhury",
    ),
  ).toBe(true);
  expect(marketingSample.csv).toContain('"House 12, Road 4, Dhanmondi"');
  expect(marketingSample.payroll.rows[0]?.employee_id).toBe(1);
});
```

- [ ] **Step 2: Keyboard pass** on `/` then `/generate`: tab through header, demo copy, footer; then quota, schema, Generate, tabs, downloads.
- [ ] **Step 3: Commit** `test: lock marketing fixture edge cases`

---

## Phase 6: Developer handoff

**Deliverables:** Asset rules, redlines as tokens, component behavior in `docs/ui.md`.

**Rationale:** This repo’s handoff is the UI spec plus Vitest, not a detached design file. Pages must not grow markup.

**Methods:** Checklist against `docs/ui.md` Files, Components, Copy, Accessibility, Screen exit.

### Task 6: Handoff checklist and root page freeze

**Files:**
- Verify: `app/page.tsx`
- Modify: `docs/ui.md` Screen exit if marketing keyboard order is missing
- Test: `src/ui/marketing.test.ts`, `src/config/copy.test.ts`

**Root page (canonical, do not “enrich”):**

```tsx
import { MarketingPage } from "@/components/marketing-page";

export default function Home() {
  return <MarketingPage />;
}
```

**Asset rules:**

- No new illustration files in `public/brand/` for the live page (except the approved `marketing-product-dark.jpg`, `marketing-locale-dark.jpg`, and `marketing-flow.jpg`).
- Existing JPGs may remain unreferenced
- Favicon/wordmark only via `BrandMark`
- Email templates stay dark `#0a0a0a` well + emerald button; do not mention Supabase

**Redlines:**

- Space only from the 4–32 scale
- Type only 12/14/16/20 (and 48/60 for marketing display) and 13px mono
- Primary rectangle buttons; radius `--radius`
- One `h1` per page from the Copy table

**Component behavior for engineering:**

- `MarketingPage`: Server Component, Suspense fallback is guest chrome
- `MarketingDemo`: only client island on `/`
- `AppHeader`: quota + account; not used on `/`
- Copy keys never inlined in pages

- [ ] **Step 1: Add marketing keyboard order to `docs/ui.md` Accessibility**

```markdown
Marketing tab order: wordmark, theme, session actions, hero CTAs, demo SQL/Prisma tabs, Copy schema, sample table tabs, footer links.
```

- [ ] **Step 2: Run related tests**

```bash
pnpm exec vitest run src/ui/marketing.test.ts src/config/copy.test.ts src/auth/gate.test.ts src/ui/header-nav.test.ts
```

Expected: PASS

- [ ] **Step 3: Keyboard-only screen exit** as in `docs/ui.md`: sign in, paste, generate, switch tabs, download, open history. Record contrast for body, helper, emerald label, textarea edge.
- [ ] **Step 4: Commit** `docs: add marketing keyboard order to UI spec`

---

## What this program does not do

- Guest generate on `/`
- A second type scale or font
- Community, changelog, or logo wall
- Replacing shadcn
- Light-first marketing (settings may offer light; default remains dark)
- Executing pasted SQL
