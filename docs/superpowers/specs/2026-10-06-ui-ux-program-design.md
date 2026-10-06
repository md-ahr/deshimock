# DeshiMock UI/UX program design

Date: 2026-10-06

## Goal

Turn first-time visitors into a first successful Generate, then a repeat download, without decorative marketing chrome. The product stays a dark workbench that pastes SQL or Prisma, returns Bangladesh relational rows, and never executes the paste.

Primary metric: **activation**, not community. A visitor who understands the job, creates an account, pastes a real schema, and downloads `.sql` / `.json` / `.csv` is a win. Secondary metric: **repeat use** via History and saved schemas within the 7-day window and the 20-run Pacific-day quota.

## Audience

Jobs, not lifestyle personas. Each person arrives with a schema and a locale problem.

| Audience | Job to be done | Success looks like | Failure we design against |
| --- | --- | --- | --- |
| Local software agencies | Seed a BD client demo DB that will not embarrass the pitch | Related `employees` / `payroll_items` with Dhaka mobiles and BDT | Western faker names, orphan FKs, executed SQL |
| Freelance developers | Get INSERT/JSON/CSV tonight from a Prisma model | Copy schema, generate, download, leave | Guest generate, billing walls, column mappers |
| In-house enterprise teams | Safe mock data from production-shaped SQL, no live run | Trust line is visible; paste is stored, not executed | Ambiguous “we run your SQL” copy |
| QA and automation engineers | Stable fixtures: long names, null notes, quoted CSV, matching ids | Preview shows the Fatema / Chowdhury / Dhanmondi fixtures | Lorem, truncated-only names, missing empty cells |

Do not add buyer-journey theater (testimonials, logos, Memphis figures). Proof is the sample schema, sample tables, and download snippets.

## Product boundaries

MVP is FR-01 through FR-06 only. Out of scope for this program: column mapper, team admin, SSO, billing, guest generate, light-only marketing, FAQ grids, live Gemini on `/`.

Existing source of truth for screens, tokens, copy, and states: `docs/ui.md`. This program does not invent a second visual language. It sequences discovery, IA, wireframes, tokens, states, and handoff on top of that spec.

## Root page contract (standard App Router pattern)

`app/page.tsx` stays a Server Component that imports one product component and contains no control markup:

```tsx
import { MarketingPage } from "@/components/marketing-page";

export default function Home() {
  return <MarketingPage />;
}
```

`/` is public. Signed-in users are not redirected. Session chrome is read in `hasSignedInSession` (`'use cache: private'`), not in the page file. Workbench lives at `/generate`. Copy lives in `src/config/copy.ts`. Sample rows live in `src/ui/marketing.ts`.

## Current IA (as-built)

Routes: `/` marketing, `/generate` workbench, `/login` `/signup` `/forgot-password` `/reset-password`, `/history` `/history/[id]`, `/profile`, `/settings`. Auth and 404 use `PublicShell`. Signed-in pages use `AppHeader`.

Marketing body (today) is: header, hero + decorative screenshot, why + screenshot, how (3 steps), try a schema, download snippets, limits, guest closing CTA + screenshot, footer.

Gap vs anti-slop: three `ThemeShot` images with empty `alt`, `h1` at `text-2xl` instead of the 20px title scale, card hover chrome, and screenshots competing with the live `MarketingDemo`. Discovery must decide whether screenshots stay; default recommendation is **remove decorative shots** and let the demo table be the proof.

## Anti-slop rules (every phase)

1. Function over decoration. No glass, blobs, drop shadows as depth, Corporate Memphis, or unused screenshot collages. Borders are 1px `#27272a`. Emerald is primary actions and Ready only.
2. Contextual realism. Fixtures from `docs/ui.md`: `Fatema Akter`, `Mohammad Abdullah Al Faruque Chowdhury` (wrap, full string available), `017`/`018`/`+880` mobiles, Dhaka/Sylhet/Chattogram, salary `45000`, notes empty and `House 12, Road 4, Dhanmondi`, matching `employee_id`. No Lorem Ipsum. No Western streets.
3. Atomic tokens only. Spacing 4/8/12/16/24/32. Type 12/14/16/20. Code 13px / 1.5. Radius is `--radius`. Colors from `app/globals.css` after any shadcn rewrite.
4. Hierarchy and affordance. One `h1` per page. Buttons look like buttons (rectangle, not pill for Generate). Contrast: body and helper ≥ 4.5:1; textarea edge ≥ 3:1. No low-contrast zinc-on-zinc.
5. WCAG 2.1 AA in the workflow. Visible labels, keyboard order from `docs/ui.md`, `aria-live` on progress, focus to alert on error and preview heading on success, `prefers-reduced-motion` disables skeleton pulse, color is never the only status.

## Design system stance

Reuse shadcn primitives in `components/ui`. Product components in `components/` compose those primitives. Do not restyle primitives. Do not add a second library. Client islands stay the list in `docs/ui.md`. New marketing interaction goes in `MarketingDemo` only.

## Success criteria for the program

- A keyboard-only path: land on `/`, understand paste → generate → download, sign up, paste fixture SQL, generate, switch parent then child tab, download, open History.
- Marketing and workbench share tokens, fixtures, and copy keys.
- Empty, error, quota-zero, and long-name states are specified before high-fidelity paint.
- Handoff is `docs/ui.md` + copy tests + component files, not a separate Figma-only source.
