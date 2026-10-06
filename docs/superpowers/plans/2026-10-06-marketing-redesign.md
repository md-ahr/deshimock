# Marketing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the public marketing page (`/`) to use full-width images and a minimalist, centered layout with a large typography scale.

**Architecture:** Rewrite `components/marketing-page.tsx`. Keep `app/page.tsx` as a simple import. Use `next/image` for new brand assets. Maintain existing Suspense boundaries for session state.

**Tech Stack:** Next.js 16 App Router, Tailwind 4, `next/image`.

## Global Constraints

- Pages import `components/*` only. No control markup in `app/**/page.tsx`.
- No `cookies()` in page files. Session uses `'use cache: private'` via `hasSignedInSession()`.
- One failing Vitest per behavior change, then minimum code.
- Palette: `#0a0a0a` background, `#111111` card/panel, `#27272a` borders. Primary emerald only for key actions.

---

### Task 1: Rebuild Marketing Page Layout

**Files:**
- Modify: `components/marketing-page.tsx`
- Test: `src/ui/marketing.test.ts` (run to ensure we didn't break copy contracts)

**Interfaces:**
- Consumes: `public/brand/marketing-product-dark.jpg`, `public/brand/marketing-locale-dark.jpg`, `public/brand/marketing-flow.jpg`

- [ ] **Step 1: Write the failing test** (if applicable, else skip to implementation since this is a visual refactor and the copy strings are already tested). We will run existing marketing tests to ensure they still pass.

Run: `pnpm exec vitest run src/ui/marketing.test.ts`
Expected: PASS

- [ ] **Step 2: Rewrite `MarketingMain` in `components/marketing-page.tsx`**

Replace `MarketingMain` with the new design:
- Import `Image` from `next/image`.
- Build the Centered Hero section (`h1` text-5xl/6xl, CTAs, product image).
- Build the Value Props section (alternating text and full-width images for locale and flow).
- Build the 3 Steps section (minimalist grid).
- Build the Downloads section (SQL/JSON/CSV grid).
- Build the Trust/Limits grid.

```tsx
import Image from "next/image";
// ... existing imports ...

// ... (keep MarketingCtas, Eyebrow, Section, ClosingCta, HeaderWithSession, CtasWithSession, ClosingWithSession, FooterWithSession) ...

function MarketingMain() {
  const steps = [copy.marketingStep1, copy.marketingStep2, copy.marketingStep3];
  const stats = marketingStats();
  const limits = [copy.marketingTrust, copy.rowHint, copy.tableHint, copy.oneRun, copy.marketingQuota];

  return (
    <main>
      {/* Hero */}
      <section className="flex flex-col items-center text-center gap-8 py-20 px-4">
        <div className="flex max-w-3xl flex-col gap-6 items-center">
          <Eyebrow>{copy.productName}</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
            {copy.marketingTitle}
          </h1>
          <p className="text-muted-foreground max-w-xl text-base sm:text-lg">
            {copy.marketingHelp}
          </p>
          <Suspense fallback={<MarketingCtas signedIn={false} />}>
            <CtasWithSession />
          </Suspense>
        </div>
        <div className="w-full max-w-6xl mt-8">
          <Image
            src="/brand/marketing-product-dark.jpg"
            alt="DeshiMock Workbench"
            width={1200}
            height={800}
            className="rounded-lg border border-border w-full h-auto"
            priority
          />
        </div>
      </section>

      {/* Feature A */}
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-24 md:flex-row md:items-center">
        <div className="flex-1 flex flex-col gap-4">
          <h2 className="text-3xl font-semibold tracking-tight">Authentic Bangladesh Data</h2>
          <p className="text-muted-foreground text-lg">Generate culturally accurate names, phone numbers, districts, and NIDs instantly.</p>
        </div>
        <div className="flex-1">
          <Image
            src="/brand/marketing-locale-dark.jpg"
            alt="Bangladesh Locale Data"
            width={600}
            height={400}
            className="rounded-lg border border-border w-full h-auto"
          />
        </div>
      </section>

      {/* Feature B */}
      <section className="mx-auto flex w-full max-w-6xl flex-col-reverse gap-12 px-4 py-24 md:flex-row md:items-center">
        <div className="flex-1">
          <Image
            src="/brand/marketing-flow.jpg"
            alt="Seamless Generation Flow"
            width={600}
            height={400}
            className="rounded-lg border border-border w-full h-auto"
          />
        </div>
        <div className="flex-1 flex flex-col gap-4">
          <h2 className="text-3xl font-semibold tracking-tight">Seamless Generation</h2>
          <p className="text-muted-foreground text-lg">Paste your SQL or Prisma. We parse it safely without executing anything, preserving your foreign keys.</p>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto w-full max-w-6xl px-4 py-24 border-t border-border">
        <div className="flex flex-col gap-12">
          <Section title={copy.marketingHow}>
            <ol className="grid list-none grid-cols-1 gap-8 sm:grid-cols-3">
              {steps.map((step, index) => (
                  <li key={step} className="flex flex-col gap-4">
                    <p className="text-muted-foreground font-mono text-xl">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <p className="text-xl font-semibold tracking-tight text-pretty">
                      {step}
                    </p>
                  </li>
              ))}
            </ol>
          </Section>
        </div>
      </section>

      {/* Code Outputs */}
      <section className="mx-auto w-full max-w-6xl px-4 py-24 border-t border-border">
        <Section title={copy.marketingDownloads}>
          <div className="grid grid-cols-1 min-[1280px]:grid-cols-3 gap-6">
            {(
              [
                [".sql", marketingSample.insert],
                [".json", marketingSample.json],
                [".csv", marketingSample.csv],
              ] as const
            ).map(([label, body]) => (
              <div key={label} className="bg-card flex min-w-0 flex-col border border-border rounded-lg overflow-hidden">
                <p className="text-muted-foreground border-border border-b px-4 py-3 font-mono text-xs">
                  {label}
                </p>
                <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.5] [tab-size:2]">
                  {body}
                </pre>
              </div>
            ))}
          </div>
        </Section>
      </section>

      {/* Limits & Trust */}
      <section className="mx-auto w-full max-w-6xl px-4 py-24 border-t border-border">
        <Section title={copy.marketingLimits}>
          <ul className="grid list-none grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {limits.map((item) => (
              <li key={item} className="text-muted-foreground text-sm leading-6 bg-card border border-border p-4 rounded-lg">
                {item}
              </li>
            ))}
          </ul>
        </Section>
      </section>

      {/* Demo (Optional, keeping it available if needed, but hero handles visual proof) */}
      <section className="mx-auto w-full max-w-4xl px-4 py-24 border-t border-border">
         <div className="flex flex-col gap-6 text-center mb-12">
            <h2 className="text-3xl font-semibold tracking-tight">{copy.marketingDemo}</h2>
            <p className="text-muted-foreground text-base">{copy.marketingDemoHelp}</p>
         </div>
         <MarketingDemo />
      </section>

      <Suspense fallback={<ClosingCta signedIn={false} />}>
        <ClosingWithSession />
      </Suspense>
      <Suspense fallback={<MarketingFooter signedIn={false} />}>
        <FooterWithSession />
      </Suspense>
    </main>
  );
}
```

- [ ] **Step 3: Run the project tests to verify everything compiles and passes**

Run: `pnpm run test`

- [ ] **Step 4: Commit**

```bash
git add components/marketing-page.tsx
git commit -m "feat: redesign marketing page with new imagery and scale"
```