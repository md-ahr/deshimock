# Marketing Page Redesign

Date: 2026-10-06

## Goal
Redesign the public marketing page (`/`) from scratch to be visually striking, minimalist, and image-forward. The design must use a strictly neutral palette, incorporating the newly provided brand images (`marketing-product-dark.jpg`, `marketing-locale-dark.jpg`, `marketing-flow.jpg`) while maintaining the existing copy and routing architecture.

## Architecture
- **Palette**: Neutral. `#0a0a0a` background, `#111111` secondary surfaces, `#27272a` borders. Emerald (`--primary`) is exclusively for primary CTAs and focus rings.
- **Typography**: Geist and Geist Mono.
- **Components**: We will completely rewrite `components/marketing-page.tsx`.
- **Images**: Use `next/image` to load assets from `/public/brand/`.
- **State**: Maintain the `Suspense` and `hasSignedInSession()` architecture to stream session state without breaking static rendering for guests.

## Page Layout Flow

### 1. Centered Hero
- Header: Wordmark and Theme toggle.
- `h1`: `Bangladesh mock data from SQL or Prisma.` (Centered, `tracking-tight`, `text-balance`, `5xl/6xl`).
- Helper: `Paste a schema. Get names, phones, districts, and related rows.` (Centered).
- CTAs: Primary "Sign up" (Emerald) and Outline "Sign in". If signed in, "Open workbench".
- Hero Image: A large, edge-to-edge (within a max-width container) render of `marketing-product-dark.jpg` with a 1px `#27272a` border and slight border radius.

### 2. Value Propositions
Two alternating feature rows.
- **Feature A (Locale Focus)**:
  - Left: H2 "Authentic Bangladesh Data", paragraph explaining the localization (drawn from existing marketing points).
  - Right: `marketing-locale-dark.jpg` displayed edge-to-edge.
- **Feature B (Workflow Focus)**:
  - Left: `marketing-flow.jpg` displayed edge-to-edge.
  - Right: H2 "Seamless Generation", paragraph explaining the parse-only nature and speed.

### 3. How It Works (3 Steps)
- A minimalist 3-column grid (1x3 on mobile).
- Each column shows a mono step number (01, 02, 03) and the step text (`Paste SQL or Prisma.`, `Generate Bangladesh rows.`, `Download .sql, .json, and .csv.`).

### 4. Code Output
- A 3-column grid displaying the `.sql`, `.json`, and `.csv` samples.
- Panels use `#111111` background, mono font, and 1px borders.

### 5. Trust & Closing
- A minimalist grid or list for limits/trust points (`We parse it. We do not run it.`, etc.).
- A bold closing CTA section for guests repeating the blurb and buttons.
- Minimalist footer.

## Out of Scope
- Changing the underlying `MarketingPage` routing or auth logic.
- Changing `hasSignedInSession()` behavior.
- Altering the actual workbench application (`/generate`).
- Adding new copy (we will reuse the strings in `src/config/copy.ts` and `src/ui/marketing.ts`).