# DeshiMock Feature Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement [2026-10-05-deshimock-execution.md](./2026-10-05-deshimock-execution.md) task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship DeshiMock as six features you can check one at a time: a dark shell, sign-in, schema paste, Bangladesh row generation, downloads, then saved history.

**Architecture:** Domain code lives in `src/` and is tested with Vitest before any page imports it. Next.js pages only import `components/*`. Gemini runs in a route handler, one compact IR call per table. Implementation order is the execution plan, Tasks 1 through 33. This file is the grouped index of those tasks. Do not start a feature section ahead of its execution-plan task.

**Tech Stack:** Next.js 16.3 App Router, React 19, Tailwind 4, Vitest 5, `@supabase/ssr`, `@google/genai` model `gemini-3-flash-preview`, pnpm.

## How to work

Check off Tasks 1 through 33 in [2026-10-05-deshimock-execution.md](./2026-10-05-deshimock-execution.md). Read the matching section here for the grouped write-up. Where a step differs, the execution plan wins.

| Execution | This file | Stop when |
| --- | --- | --- |
| 1–2 | Feature 2, Task 1 | Missing names and a public secret both throw `ConfigError`. |
| 3 | Feature 1, Task 1 | `limits` matches the caps. |
| 4 | Feature 1, Task 2 | `copy` holds every workbench sentence, including save and auth. |
| 5 | Feature 1, Task 3 | Token pairs pass contrast. |
| 6 | Feature 1, Task 5 | Browser CSP does not allow the Gemini host. |
| 7 | Feature 4, Task 9 | Logs drop secrets and schema text. |
| 8 | Feature 1, Task 6 | `app/error.tsx` calls `reset` and shows one sentence. |
| 9 | Feature 1, Task 4 | Dark page, title `DeshiMock`, `lang="en"`. |
| 10–11 | Feature 3, Tasks 1–2 | Paste size, table count, and row bounds. |
| 12–16 | Feature 4, Tasks 1–5 | IR, foreign keys, Prisma, Bangladesh checks, copied keys. |
| 17 | Feature 5, Task 1 | SQL, JSON, and quoted CSV from the rows. |
| 18–19 | Feature 6, Task 1 | Pacific day and one in-flight run. |
| 20–22 | Feature 4, Tasks 6–8 | Exact JSON, `generateRun` returns exports, one Gemini retry. |
| 23–24 | Feature 2, Tasks 2–3 | Gate, then the owner-only migration file. Do not run that SQL. |
| 25–26 | Feature 3, Task 3 | Empty workbench, then field errors. Two execution commits. |
| 27–28 | Feature 4, Task 10 | Progress, then parent tabs. Two execution commits. |
| 29 | Feature 5, Task 2 | Downloads. `fflate` and `src/export/zip.ts`. |
| 30 | Feature 2, Task 4 | Auth screens. Sentences come from `copy`. |
| 31 | Feature 6, Task 3 | History list and saved run. No Gemini. `GET` only. |
| 32 | Feature 4, Task 11 and Feature 6, Task 2 | One `POST /api/generate`, including `429`. No history insert. |
| 33 | Feature 6, Tasks 2 and 4 | `POST /api/history`, saved-schema select, Run again. |

Shared types used by later features:

```ts
export type ColumnIr = {
  name: string;
  dataType: "int" | "text" | "numeric" | "bool" | "uuid" | "timestamp";
  nullable: boolean;
  primaryKey: boolean;
  references: { table: string; column: string } | null;
};

export type TableIr = {
  name: string;
  columns: ColumnIr[];
};

export type SchemaIr = { tables: TableIr[] };

export type Cell = string | number | boolean | null;
export type Row = Record<string, Cell>;
export type RowSet = Record<string, Row[]>;
```

`ColumnIr`, `TableIr`, and `SchemaIr` are created in Feature 4, Task 1, in `src/schema/ir.ts`. `Cell`, `Row`, and `RowSet` live in the same file.

## Global Constraints

- Model is `gemini-3-flash-preview` only. If the model is missing, fail the request. Do not fall back to another model.
- Signed-in users only. One generation in flight per user. 20 successful generations per user per Pacific day. The day resets at midnight Pacific time.
- Input is compact IR only, from at most 100 KB of pasted schema. Maximum 8 tables per run. No raw SQL, Prisma source, history rows, prompts, or exports are sent to the model.
- The response body is the JSON value and nothing else. `responseSchema` required. No markdown, labels, or explanation. `includeThoughts: false`. Discard any thought parts. Thinking level `minimal`. Temperature 0. `maxOutputTokens` 8192 per table. Default 20 rows, maximum 100.
- One `generateContent` per table, in parallel, no tools, search, grounding, or code execution. Abort each call at 6 seconds.
- One retry on `429` or `503`, after `Retry-After` when present. Invalid JSON, a thought, extra text, a safety block, or a second failure ends the run. No repair prompt.
- Do not log the API key, prompt, IR, or raw model response. Return rows and export text only.
- A re-download of `generation_history` must not call Gemini.
- Never execute pasted SQL or Prisma. Store it as text for the signed-in user.
- Dark only. `lang="en"`. English chrome. Data locale is Bangladesh.
- Pages import `components/*`. No control markup in `app/**/page.tsx`.
- `use client` only in `SchemaForm`, `PreviewPanel`, `DownloadBar`, `AuthForm`, `AppHeader`, and the framework-required `app/error.tsx`.
- Auth redirects live in root `proxy.ts`. Do not add `middleware.ts`.
- Behavior changes start with one failing Vitest. Domain tests run in Node. Mock Gemini at the HTTP boundary. Do not mock phone rules, foreign-key checks, or export formatting.
- Free tiers only: Vercel Hobby, Supabase free, Gemini free tier.
- `proxyClientMaxBodySize` stays at the Next.js default (10MB). A 100 KB cap enforced only by that buffer would truncate the paste and continue. The user-facing cap is `validatePaste` in application code.

---

## Feature 1 — Dark shell

**Requirement:** `docs/ui.md` shell, tokens, and type. No product behavior yet.

**Execution tasks:** 3, 4, 5, 6, 8, and 9. Tasks 1 and 2 come first.

**Stop when:** `pnpm test` passes. `pnpm dev` shows a dark page, document title `DeshiMock`, `lang="en"`, and no starter marketing, Inter, Arial, or light-theme media query.

### Task 1: Shared caps

**Files:**
- Create: `src/config/limits.ts`
- Test: `src/config/limits.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `limits` with `maxSchemaBytes: 102400`, `maxTables: 8`, `defaultRows: 20`, `maxRows: 100`, `runsPerPacificDay: 20`, `geminiAbortMs: 6000`, `runBudgetMs: 8000`, `maxOutputTokens: 8192`, `model: "gemini-3-flash-preview"`, `temperature: 0`, `thinkingLevel: "minimal"`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { limits } from "./limits";

it("matches the production caps a user is told about", () => {
  expect(limits).toEqual({
    maxSchemaBytes: 100 * 1024,
    maxTables: 8,
    defaultRows: 20,
    maxRows: 100,
    runsPerPacificDay: 20,
    geminiAbortMs: 6_000,
    runBudgetMs: 8_000,
    maxOutputTokens: 8192,
    model: "gemini-3-flash-preview",
    temperature: 0,
    thinkingLevel: "minimal",
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/limits.test.ts`

Expected: FAIL with cannot find module `./limits`.

- [ ] **Step 3: Write minimal implementation**

```ts
export const limits = {
  maxSchemaBytes: 100 * 1024,
  maxTables: 8,
  defaultRows: 20,
  maxRows: 100,
  runsPerPacificDay: 20,
  geminiAbortMs: 6_000,
  runBudgetMs: 8_000,
  maxOutputTokens: 8192,
  model: "gemini-3-flash-preview",
  temperature: 0,
  thinkingLevel: "minimal",
} as const;
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/limits.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/config/limits.ts src/config/limits.test.ts
git commit -m "feat: share generation caps in one module"
```

### Task 2: Shared sentences

**Files:**
- Create: `src/config/copy.ts`
- Test: `src/config/copy.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `copy` as written below. Later UI imports `copy` and does not retype these sentences.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "./copy";

it("uses the workbench sentences", () => {
  expect(copy.schemaHelper).toBe(
    "SQL CREATE TABLE or Prisma. We parse it. We do not run it.",
  );
  expect(copy.storage).toBe("Saved to your account. Not executed.");
  expect(copy.emptyPreview).toBe("Generated tables show up here.");
  expect(copy.generating).toBe("Generating…");
  expect(copy.ready).toBe("Ready");
  expect(copy.savedRun).toBe("Saved run. No new generation.");
  expect(copy.quota(3)).toBe("3 of 20 runs left today");
  expect(copy.quotaReset).toBe("Resets at midnight Pacific time.");
  expect(copy.rowHint).toBe("Default 20 rows, maximum 100.");
  expect(copy.tableHint).toBe("Maximum 8 tables.");
  expect(copy.oneRun).toBe("One run at a time.");
  expect(copy.pageTitle).toBe("Generate mock data");
  expect(copy.historyTitle).toBe("History");
  expect(copy.signInTitle).toBe("Sign in");
  expect(copy.productName).toBe("DeshiMock");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/copy.test.ts`

Expected: FAIL with cannot find module `./copy`.

- [ ] **Step 3: Write minimal implementation**

```ts
export const copy = {
  schemaHelper: "SQL CREATE TABLE or Prisma. We parse it. We do not run it.",
  storage: "Saved to your account. Not executed.",
  emptyPreview: "Generated tables show up here.",
  generating: "Generating…",
  ready: "Ready",
  savedRun: "Saved run. No new generation.",
  quota: (left: number) => `${left} of 20 runs left today`,
  quotaReset: "Resets at midnight Pacific time.",
  rowHint: "Default 20 rows, maximum 100.",
  tableHint: "Maximum 8 tables.",
  oneRun: "One run at a time.",
  pageTitle: "Generate mock data",
  historyTitle: "History",
  signInTitle: "Sign in",
  signUpTitle: "Sign up",
  productName: "DeshiMock",
  pasteTooLarge: "Schema is over 100 KB. Shorten it and try again.",
  tooManyTables: "This schema has more than 8 tables.",
  badRowCount: "Enter a whole number from 1 to 100.",
  signOut: "Sign out",
  generate: "Generate",
  schemaNameLabel: "Schema name",
  saveSchema: "Save",
  runAgain: "Run again",
  configFailure: "DeshiMock is not available right now. Try again in a few minutes.",
  runFailure: "This run did not finish. Your schema is still here.",
  emailRequired: "Enter an email address.",
  passwordRequired: "Enter a password.",
  tryAgain: "Try again",
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/copy.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/config/copy.ts src/config/copy.test.ts
git commit -m "feat: keep workbench sentences in one module"
```

### Task 3: Contrast pairs

**Files:**
- Create: `src/config/contrast.ts`
- Create: `src/config/tokens.ts`
- Test: `src/config/tokens.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `contrastRatio(foreground: string, background: string): number` and `tokens`

`tokens.input` (`#8a8a93`) is the textarea edge. `#27272a` on `#111111` is about 1.3:1, so the field edge uses a gray that clears 3:1. Panel separators keep `tokens.border`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import { tokens } from "./tokens";

it("meets the screen-exit contrast pairs", () => {
  expect(contrastRatio(tokens.foreground, tokens.background)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(tokens.mutedForeground, tokens.card)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(tokens.primaryForeground, tokens.primary)).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(tokens.input, tokens.card)).toBeGreaterThanOrEqual(3);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/tokens.test.ts`

Expected: FAIL with cannot find module `./contrast`.

- [ ] **Step 3: Write minimal implementation**

`src/config/tokens.ts`:

```ts
export const tokens = {
  background: "#0a0a0a",
  card: "#111111",
  border: "#27272a",
  foreground: "#fafafa",
  mutedForeground: "#a1a1aa",
  primary: "#34d399",
  primaryForeground: "#052e16",
  input: "#8a8a93",
} as const;
```

`src/config/contrast.ts`:

```ts
function channel(hex: string, index: number): number {
  const value = Number.parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  return 0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 1) + 0.0722 * channel(hex, 2);
}

export function contrastRatio(foreground: string, background: string): number {
  const lighter = Math.max(luminance(foreground), luminance(background));
  const darker = Math.min(luminance(foreground), luminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}
```

If `primaryForeground` on `primary` is under 4.5, darken `primaryForeground` until the test passes. Do not change `background`, `card`, or `foreground`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/tokens.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/config/contrast.ts src/config/tokens.ts src/config/tokens.test.ts
git commit -m "feat: lock color tokens to WCAG contrast"
```

### Task 4: Document shell

**Files:**
- Create: `src/config/shell.ts`
- Test: `src/config/shell.test.ts`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `copy.productName`, `tokens`
- Produces: `shell` with `title: "DeshiMock"`, `lang: "en"`, `htmlClass: "dark"`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { shell } from "./shell";

it("sets the document contract", () => {
  expect(shell).toEqual({ title: "DeshiMock", lang: "en", htmlClass: "dark" });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/shell.test.ts`

Expected: FAIL with cannot find module `./shell`.

- [ ] **Step 3: Write minimal implementation**

`src/config/shell.ts`:

```ts
import { copy } from "./copy";

export const shell = {
  title: copy.productName,
  lang: "en",
  htmlClass: "dark",
} as const;
```

`app/layout.tsx` keeps Geist and Geist Mono from `next/font/google` on `--font-geist-sans` and `--font-geist-mono`. `html` gets `lang={shell.lang}` and `className` that includes `shell.htmlClass` plus the font variables. Metadata title is `shell.title`. Body uses the sans variable. Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/layout.md` before editing the layout.

`app/page.tsx` returns `null`. Feature 3 mounts the workbench.

`app/globals.css` deletes the `prefers-color-scheme` block and the `Arial` body font. Set the token variables from `tokens` on `:root`. Body background is `var(--background)`, color is `var(--foreground)`, font-family is `var(--font-geist-sans), sans-serif`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/shell.test.ts`

Expected: PASS

Then run `pnpm dev` and open `/`. Confirm the title, a near-black page, and no Next.js logo or template links.

- [ ] **Step 5: Commit**

```bash
git add src/config/shell.ts src/config/shell.test.ts app/layout.tsx app/globals.css app/page.tsx
git commit -m "feat: set the dark English DeshiMock shell"
```

### Task 5: Browser cannot call Gemini

**Files:**
- Create: `src/config/headers.ts`
- Test: `src/config/headers.test.ts`
- Modify: `next.config.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `securityHeaders(supabaseOrigin: string): { key: string; value: string }[]`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { securityHeaders } from "./headers";

it("sets browser headers that omit the Gemini host", () => {
  const headers = Object.fromEntries(
    securityHeaders("https://example.supabase.co").map((header) => [header.key, header.value]),
  );
  expect(headers["Content-Security-Policy"]).toContain(
    "connect-src 'self' https://example.supabase.co",
  );
  expect(headers["Content-Security-Policy"]).not.toContain("googleapis.com");
  expect(headers["Content-Security-Policy"]).not.toContain("generativelanguage");
  expect(headers["X-Content-Type-Options"]).toBe("nosniff");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/headers.test.ts`

Expected: FAIL with cannot find module `./headers`.

- [ ] **Step 3: Write minimal implementation**

```ts
export function securityHeaders(supabaseOrigin: string): { key: string; value: string }[] {
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "script-src 'self'",
    `connect-src 'self' ${supabaseOrigin}`,
  ].join("; ");
  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Content-Security-Policy", value: csp },
  ];
}
```

Read `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/headers.md`. `next.config.ts` keeps `reactCompiler: true`, sets `poweredByHeader: false`, and `headers()` returns `[{ source: "/:path*", headers: securityHeaders(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://*.supabase.co") }]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/headers.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/config/headers.ts src/config/headers.test.ts next.config.ts
git commit -m "feat: keep Gemini off the browser CSP"
```

### Task 6: A thrown page shows one sentence

**Files:**
- Create: `src/config/public-error.ts`
- Test: `src/config/public-error.test.ts`
- Create: `app/error.tsx`

**Interfaces:**
- Consumes: `copy.configFailure`, `copy.runFailure`, `copy.tryAgain`
- Produces: `publicErrorMessage(kind: "config" | "run"): string`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "./copy";
import { publicErrorMessage } from "./public-error";

it("returns a sentence and hides the thrown message", () => {
  expect(publicErrorMessage("config")).toBe(copy.configFailure);
  expect(publicErrorMessage("run")).toBe(copy.runFailure);
  expect(publicErrorMessage("run")).not.toContain("GEMINI");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/public-error.test.ts`

Expected: FAIL with `publicErrorMessage` not defined.

- [ ] **Step 3: Write minimal implementation**

```ts
import { copy } from "./copy";

export function publicErrorMessage(kind: "config" | "run"): string {
  return kind === "config" ? copy.configFailure : copy.runFailure;
}
```

Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md`. `app/error.tsx` is a client component. Props are `error: Error & { digest?: string }` and `reset: () => void`. Render `publicErrorMessage("run")` in an `h1` and a button labeled `copy.tryAgain` whose `onClick` is `reset`. Do not render `error.message` or `error.stack`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/public-error.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/config/public-error.ts src/config/public-error.test.ts app/error.tsx
git commit -m "feat: show one sentence when a page throws"
```

---

## Feature 2 — Sign in

**Requirement:** FR-06 email and password. Owner-only tables exist as a migration file. This feature does not apply that SQL to a live database.

**Execution tasks:** 1, 2, 23, 24, and 30. Auth screens are Task 30, after the workbench.

**Stop when:** `/login` and `/signup` each show one form. Empty submit shows `Enter an email address.` and `Enter a password.` Enter submits. An unsigned visit to `/` redirects to `/login`. A signed-in visit to `/login` redirects to `/`. `pnpm test` passes.

Until Supabase env vars exist, the redirect test is the Vitest on `gateDecision`. Browser redirect needs a real project URL and publishable key in `.env.local`.

### Task 1: Server env fails closed

**Files:**
- Create: `src/config/env.ts`
- Test: `src/config/env.test.ts`
- Create: `.env.example`

**Interfaces:**
- Consumes: nothing
- Produces: `ConfigError`, `readServerEnv(source: NodeJS.ProcessEnv): ServerEnv`

`ServerEnv` fields: `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

- [ ] **Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { ConfigError, readServerEnv } from "./env";

const complete = {
  GEMINI_API_KEY: "server-gemini",
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "publishable",
  SUPABASE_SERVICE_ROLE_KEY: "service-role",
};

describe("readServerEnv", () => {
  it("returns the four server values when every name is set", () => {
    expect(readServerEnv(complete)).toEqual(complete);
  });

  it("names every missing variable and does not include a value", () => {
    try {
      readServerEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co" });
      expect.fail("should throw");
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigError);
      expect((error as ConfigError).missing).toEqual([
        "GEMINI_API_KEY",
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "SUPABASE_SERVICE_ROLE_KEY",
      ]);
      expect((error as Error).message).not.toContain("service-role");
    }
  });

  it("rejects a secret placed on a NEXT_PUBLIC name", () => {
    expect(() =>
      readServerEnv({ ...complete, NEXT_PUBLIC_GEMINI_API_KEY: "leaked" }),
    ).toThrow(ConfigError);
    try {
      readServerEnv({ ...complete, NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "leaked" });
      expect.fail("should throw");
    } catch (error) {
      expect((error as ConfigError).missing).toContain("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY");
      expect((error as Error).message).not.toContain("leaked");
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/env.test.ts`

Expected: FAIL with `readServerEnv` not defined.

- [ ] **Step 3: Write minimal implementation**

```ts
const REQUIRED = [
  "GEMINI_API_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

const PUBLIC_SECRETS = ["NEXT_PUBLIC_GEMINI_API_KEY", "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY"] as const;

export type ServerEnv = Record<(typeof REQUIRED)[number], string>;

export class ConfigError extends Error {
  readonly missing: string[];

  constructor(missing: string[]) {
    super(`Missing server configuration: ${missing.join(", ")}`);
    this.name = "ConfigError";
    this.missing = missing;
  }
}

export function readServerEnv(source: NodeJS.ProcessEnv): ServerEnv {
  const missing = REQUIRED.filter((name) => (source[name] ?? "").trim() === "");
  const leaked = PUBLIC_SECRETS.filter((name) => (source[name] ?? "").trim() !== "");
  const problems = [...missing, ...leaked];
  if (problems.length > 0) throw new ConfigError(problems);
  return {
    GEMINI_API_KEY: source.GEMINI_API_KEY!.trim(),
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY!.trim(),
  };
}
```

`.env.example` lists the four required names with empty values. Comments say `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are server-only.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/env.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/config/env.ts src/config/env.test.ts .env.example
git commit -m "feat: fail closed on server configuration"
```

### Task 2: Route gate

**Files:**
- Create: `src/auth/gate.ts`
- Test: `src/auth/gate.test.ts`
- Create: `proxy.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `gateDecision(input: { pathname: string; hasSession: boolean }): { type: "next" } | { type: "redirect"; pathname: "/login" | "/" }`

Public paths are `/login` and `/signup`. A signed-in user on those paths redirects to `/`. An unsigned user on any other page redirects to `/login`. Paths starting with `/api/` return `{ type: "next" }` so the route can answer `401` JSON.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { gateDecision } from "./gate";

it("sends an unsigned user to login and a signed-in user away from it", () => {
  expect(gateDecision({ pathname: "/", hasSession: false })).toEqual({
    type: "redirect",
    pathname: "/login",
  });
  expect(gateDecision({ pathname: "/login", hasSession: true })).toEqual({
    type: "redirect",
    pathname: "/",
  });
  expect(gateDecision({ pathname: "/login", hasSession: false })).toEqual({ type: "next" });
  expect(gateDecision({ pathname: "/signup", hasSession: false })).toEqual({ type: "next" });
  expect(gateDecision({ pathname: "/api/generate", hasSession: false })).toEqual({ type: "next" });
  expect(gateDecision({ pathname: "/history", hasSession: true })).toEqual({ type: "next" });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/auth/gate.test.ts`

Expected: FAIL with `gateDecision` not defined.

- [ ] **Step 3: Write minimal implementation**

```ts
export function gateDecision(input: {
  pathname: string;
  hasSession: boolean;
}): { type: "next" } | { type: "redirect"; pathname: "/login" | "/" } {
  if (input.pathname.startsWith("/api/")) return { type: "next" };
  const authPage = input.pathname === "/login" || input.pathname === "/signup";
  if (input.hasSession && authPage) return { type: "redirect", pathname: "/" };
  if (!input.hasSession && !authPage) return { type: "redirect", pathname: "/login" };
  return { type: "next" };
}
```

Install `@supabase/supabase-js` and `@supabase/ssr`. Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md` before writing `proxy.ts`. Export `proxy`, not `middleware`. The matcher skips `_next/static`, `_next/image`, and paths with a file extension.

`proxy` builds a Supabase server client with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` only, calls `auth.getUser()`, then `gateDecision`. On `redirect`, return `NextResponse.redirect`. On `next`, return `NextResponse.next()` including cookie writes from the SSR client.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/auth/gate.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/auth/gate.ts src/auth/gate.test.ts proxy.ts package.json pnpm-lock.yaml
git commit -m "feat: gate signed-in routes in proxy"
```

### Task 3: Owner-only tables

**Files:**
- Create: `supabase/migrations/0001_deshimock.sql`
- Test: `src/auth/migration.test.ts`

**Interfaces:**
- Consumes: table shapes in `docs/PRD.md` section 7
- Produces: a migration file on disk. Do not connect to Postgres. Do not run the SQL.

- [ ] **Step 1: Write the failing test**

```ts
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("enables RLS, limits writes to insert, and copies new auth users", () => {
  const sql = readFileSync("supabase/migrations/0001_deshimock.sql", "utf8");
  expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
  expect(sql).toContain("user_schemas");
  expect(sql).toContain("generation_history");
  expect(sql).toContain("auth.uid() = user_id");
  expect(sql).toContain("handle_new_user");
  expect(sql.toLowerCase()).not.toContain("for update");
  expect(sql.toLowerCase()).not.toContain("for delete");
  expect(sql.toLowerCase()).not.toContain("execute_sql");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/auth/migration.test.ts`

Expected: FAIL because the file does not exist.

- [ ] **Step 3: Write minimal implementation**

Write the three `CREATE TABLE` statements from `docs/PRD.md` section 7. `csv_export` is `TEXT NOT NULL`. Enable RLS on `users`, `user_schemas`, and `generation_history`.

Policies, owner only:

- `users`: `SELECT` using `auth.uid() = id`
- `user_schemas` and `generation_history`: `SELECT` using `auth.uid() = user_id`, `INSERT` with check `auth.uid() = user_id`

Add a `security definer` function `handle_new_user` that inserts `new.id, new.email` into `public.users`, and an `AFTER INSERT` trigger on `auth.users`. Set `search_path` to empty inside the function. Do not add an update or delete policy.

Applying the file is a later operator step. Do not run it from the test.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/auth/migration.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/0001_deshimock.sql src/auth/migration.test.ts
git commit -m "feat: add owner-only schema and history tables"
```

### Task 4: Auth screens

**Files:**
- Create: `src/ui/auth-state.ts`
- Test: `src/ui/auth-state.test.ts`
- Create: `components/auth-form.tsx`
- Create: `app/login/page.tsx`
- Create: `app/signup/page.tsx`

**Interfaces:**
- Consumes: `copy.signInTitle`, `copy.signUpTitle`, `copy.emailRequired`, `copy.passwordRequired`
- Produces: `authFieldError(input: { email: string; password: string }): { email: string | null; password: string | null }`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { authFieldError } from "./auth-state";

it("requires an email and a password", () => {
  expect(authFieldError({ email: "  ", password: "" })).toEqual({
    email: copy.emailRequired,
    password: copy.passwordRequired,
  });
  expect(authFieldError({ email: "a@example.com", password: "secret" })).toEqual({
    email: null,
    password: null,
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/auth-state.test.ts`

Expected: FAIL with `authFieldError` not defined.

- [ ] **Step 3: Write minimal implementation**

```ts
import { copy } from "../config/copy";

export function authFieldError(input: { email: string; password: string }): {
  email: string | null;
  password: string | null;
} {
  return {
    email: input.email.trim() === "" ? copy.emailRequired : null,
    password: input.password === "" ? copy.passwordRequired : null,
  };
}
```

If `components.json` is missing, run `pnpm dlx shadcn@latest init` for this Tailwind 4 App Router project, then put the Feature 1 token values back into `app/globals.css`. Add `card`, `label`, `input`, and `button` from the shadcn registry before `AuthForm` imports them. Search one primitive at a time. Do not hand-write `components/ui`.

`AuthForm` props: `{ mode: "sign-in" | "sign-up" }`. One card. Email and password inputs with visible labels. Field errors use `role="alert"`. The submit button is `Sign in` or `Sign up`. Enter submits. Sign-in links to `/signup`. Sign-up links to `/login`. The `h1` is `copy.signInTitle` or `copy.signUpTitle`.

Submit calls the browser Supabase client (`@supabase/ssr`) `signInWithPassword` or `signUp`, using only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Show the Supabase error sentence on the form. Do not log the password.

`app/login/page.tsx` and `app/signup/page.tsx` import `AuthForm` only.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/auth-state.test.ts`

Expected: PASS

Open `/login` in the browser. Submit empty. Confirm both sentences. Tab through the fields and press Enter.

- [ ] **Step 5: Commit**

```bash
git add src/ui/auth-state.ts src/ui/auth-state.test.ts components/auth-form.tsx app/login/page.tsx app/signup/page.tsx components.json app/globals.css components/ui
git commit -m "feat: add email and password auth screens"
```

---

## Feature 3 — Paste a schema

**Requirement:** FR-01. The workbench accepts SQL or Prisma text and blocks Generate when the paste or the row count is outside the caps. Nothing is parsed into rows yet.

**Execution tasks:** 10, 11, 25, and 26. Empty workbench and field errors are separate commits.

**Stop when:** A signed-in `/` shows the header, an empty schema field, row count `20`, and a disabled Generate button. The empty preview reads `Generated tables show up here.` Nine `CREATE TABLE` statements, a paste over 100 KB, and a row count of `0` each keep the text and show the matching sentence. Generate stays disabled. `pnpm test` passes.

### Task 1: Paste size and table count

**Files:**
- Create: `src/schema/validate-paste.ts`
- Test: `src/schema/validate-paste.test.ts`

**Interfaces:**
- Consumes: `limits.maxSchemaBytes`, `limits.maxTables`, `copy.pasteTooLarge`, `copy.tooManyTables`
- Produces: `validatePaste(source: string): { ok: true } | { ok: false; message: string }`

Count a table on `/create\s+table\s+/gi` or `/^\s*model\s+\w+/gim`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { validatePaste } from "./validate-paste";

it("rejects a paste over 100 KB and a ninth table", () => {
  expect(validatePaste("a".repeat(limits.maxSchemaBytes + 1))).toEqual({
    ok: false,
    message: copy.pasteTooLarge,
  });
  const sql = Array.from({ length: 9 }, (_, index) => `CREATE TABLE t${index} (id int);`).join("\n");
  expect(validatePaste(sql)).toEqual({ ok: false, message: copy.tooManyTables });
  expect(validatePaste("CREATE TABLE employees (id int);")).toEqual({ ok: true });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/schema/validate-paste.test.ts`

Expected: FAIL with `validatePaste` not defined.

- [ ] **Step 3: Write minimal implementation**

Byte length is `Buffer.byteLength(source, "utf8")`. Check bytes first, then table count. Return `{ ok: true }` only when both caps hold.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/validate-paste.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/validate-paste.ts src/schema/validate-paste.test.ts
git commit -m "feat: reject oversized schemas before generation"
```

### Task 2: Row count bounds

**Files:**
- Create: `src/schema/validate-rows.ts`
- Test: `src/schema/validate-rows.test.ts`

**Interfaces:**
- Consumes: `limits.maxRows`, `copy.badRowCount`
- Produces: `validateRows(value: number): { ok: true; rows: number } | { ok: false; message: string }`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { validateRows } from "./validate-rows";

it("accepts 1 through 100 and rejects everything else", () => {
  for (const value of [Number.NaN, 0, -1, 1.5, 101]) {
    expect(validateRows(value)).toEqual({ ok: false, message: copy.badRowCount });
  }
  expect(validateRows(1)).toEqual({ ok: true, rows: 1 });
  expect(validateRows(100)).toEqual({ ok: true, rows: 100 });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/schema/validate-rows.test.ts`

Expected: FAIL with `validateRows` not defined.

- [ ] **Step 3: Write minimal implementation**

`ok` when `Number.isInteger(value) && value >= 1 && value <= limits.maxRows`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/validate-rows.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/validate-rows.ts src/schema/validate-rows.test.ts
git commit -m "feat: bound rows per table to 1 through 100"
```

### Task 3: Empty workbench

**Files:**
- Create: `src/ui/workbench-state.ts`
- Test: `src/ui/workbench-state.test.ts`
- Create: `components/app-header.tsx`
- Create: `components/schema-form.tsx`
- Create: `components/preview-panel.tsx`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `copy`, `limits.defaultRows`, `validatePaste`, `validateRows`
- Produces: `workbenchState(input: { schema: string; rows: number; phase: "idle" | "running" | "ready" | "error" }): { generateDisabled: boolean; message: string | null; showDownloads: boolean }`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { workbenchState } from "./workbench-state";

it("disables Generate until the schema and the row count are valid", () => {
  expect(workbenchState({ schema: "  ", rows: 20, phase: "idle" })).toEqual({
    generateDisabled: true,
    message: null,
    showDownloads: false,
  });
  const nine = Array.from({ length: 9 }, (_, index) => `CREATE TABLE t${index} (id int);`).join("\n");
  expect(workbenchState({ schema: nine, rows: 20, phase: "idle" }).message).toBe(copy.tooManyTables);
  expect(
    workbenchState({ schema: "CREATE TABLE employees (id int);", rows: 0, phase: "idle" }).message,
  ).toBe(copy.badRowCount);
  expect(
    workbenchState({
      schema: "a".repeat(limits.maxSchemaBytes + 1),
      rows: 20,
      phase: "idle",
    }).message,
  ).toBe(copy.pasteTooLarge);
  expect(
    workbenchState({ schema: "CREATE TABLE employees (id int);", rows: 20, phase: "idle" })
      .generateDisabled,
  ).toBe(false);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/workbench-state.test.ts`

Expected: FAIL with `workbenchState` not defined.

- [ ] **Step 3: Write minimal implementation**

`generateDisabled` is true when `schema.trim()` is empty, `validatePaste` fails, `validateRows` fails, or `phase` is `"running"`. `message` is the first failure: paste bytes, then table count, then row count. `showDownloads` is true only when `phase` is `"ready"`. The function does not change `schema`.

Add shadcn `textarea` if it is missing. `app/page.tsx` imports `AppHeader`, `SchemaForm`, and `PreviewPanel` only. The page `h1` is `copy.pageTitle`.

`AppHeader` shows `copy.productName`, `copy.quota(20)`, `copy.quotaReset`, the account email slot, and `copy.signOut`. `SchemaForm` is a client component: label `Schema`, `copy.schemaHelper`, textarea (min-height 320px, Geist Mono, ligatures off, tab size 2), label `Rows per table`, default `limits.defaultRows`, hints `copy.rowHint`, `copy.tableHint`, `copy.oneRun`, and a Generate button that uses `workbenchState`. The validation `message` sits on the related field with `role="alert"`. The textarea keeps the user's text.

`PreviewPanel` shows `copy.emptyPreview` when there are no tables.

Desktop at 1280px: header, then two columns, schema about 45% on the left. At 390px: one column, same order. Generate stays in document order.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/workbench-state.test.ts`

Expected: PASS

Sign in and open `/`. Confirm the helper, disabled Generate, and the empty preview sentence. Paste nine tables and confirm the error stays on the field.

- [ ] **Step 5: Commit**

```bash
git add src/ui/workbench-state.ts src/ui/workbench-state.test.ts components/app-header.tsx components/schema-form.tsx components/preview-panel.tsx app/page.tsx components/ui
git commit -m "feat: show a workbench that blocks invalid pastes"
```

---

## Feature 4 — Generate rows

**Requirement:** FR-02, FR-03, and FR-04. Local code turns SQL or Prisma into compact IR. Gemini fills cell values, one call per table. Code then repairs Bangladesh fields and copies foreign keys from parent rows. The screen shows a named progress state and parent-first tabs.

**Execution tasks:** 7, 12–16, 20–22, 27, 28, and 32. `POST /api/generate` is Task 32 only.

**Stop when:** Pasting the employees / payroll_items schema and pressing Generate shows `employees` before `payroll_items`, a Bangladesh mobile, and `payroll_items.employee_id` equal to an `employees.id` from that run. The model request body contains no `CREATE TABLE` and no `model Employee`. A second click does nothing while the button reads `Generating…`. A failed run shows `copy.runFailure` and no download control. `pnpm test` passes.

This feature's `POST /api/generate` checks the session and the paste caps. The daily cap and history insert arrive in Feature 6. Until then the header can keep showing `20 of 20`.

### Task 1: CREATE TABLE becomes IR

**Files:**
- Create: `src/schema/ir.ts`
- Create: `src/schema/parse-sql.ts`
- Test: `src/schema/parse-sql.test.ts`

**Interfaces:**
- Consumes: the shared `ColumnIr` / `TableIr` / `SchemaIr` / `Row` types. Put them in `src/schema/ir.ts`.
- Produces: `parseSql(source: string): SchemaIr`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { parseSql } from "./parse-sql";

it("reads employees columns, nullability, and the primary key", () => {
  const ir = parseSql(`
    CREATE TABLE employees (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      notes TEXT
    );
  `);
  expect(ir.tables).toEqual([
    {
      name: "employees",
      columns: [
        { name: "id", dataType: "int", nullable: false, primaryKey: true, references: null },
        { name: "name", dataType: "text", nullable: false, primaryKey: false, references: null },
        { name: "notes", dataType: "text", nullable: true, primaryKey: false, references: null },
      ],
    },
  ]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/schema/parse-sql.test.ts`

Expected: FAIL with `parseSql` not defined.

- [ ] **Step 3: Write minimal implementation**

Match each `CREATE TABLE name ( ... );`. Split columns on commas that are not inside parentheses. Map `INT` / `INTEGER` / `BIGINT` to `int`, `TEXT` / `VARCHAR` to `text`, `BOOLEAN` to `bool`, `UUID` to `uuid`, `NUMERIC` / `DECIMAL` to `numeric`, `TIMESTAMP` to `timestamp`. `nullable` is false when the column contains `NOT NULL` or `PRIMARY KEY`. `primaryKey` is true when the column contains `PRIMARY KEY`. `references` is null in this task.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/parse-sql.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/ir.ts src/schema/parse-sql.ts src/schema/parse-sql.test.ts
git commit -m "feat: parse CREATE TABLE into compact IR"
```

### Task 2: Foreign keys stay on the column

**Files:**
- Modify: `src/schema/parse-sql.ts`
- Test: `src/schema/parse-sql.test.ts`

**Interfaces:**
- Consumes: `parseSql`
- Produces: `references: { table: "employees", column: "id" }` on `payroll_items.employee_id`

- [ ] **Step 1: Write the failing test**

```ts
it("keeps a column-level REFERENCES target", () => {
  const ir = parseSql(`
    CREATE TABLE employees (id INTEGER PRIMARY KEY);
    CREATE TABLE payroll_items (
      id INTEGER PRIMARY KEY,
      employee_id INTEGER NOT NULL REFERENCES employees(id)
    );
  `);
  expect(ir.tables[1]!.columns[1]).toMatchObject({
    name: "employee_id",
    nullable: false,
    references: { table: "employees", column: "id" },
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/schema/parse-sql.test.ts`

Expected: FAIL because `references` is null.

- [ ] **Step 3: Write minimal implementation**

On each column, match `/references\s+(\w+)\s*\(\s*(\w+)\s*\)/i` and set `references`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/parse-sql.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/parse-sql.ts src/schema/parse-sql.test.ts
git commit -m "feat: keep foreign keys in the schema IR"
```

### Task 3: Prisma uses the same IR

**Files:**
- Create: `src/schema/parse-prisma.ts`
- Create: `src/schema/parse.ts`
- Test: `src/schema/parse-prisma.test.ts`

**Interfaces:**
- Consumes: `SchemaIr`
- Produces: `parsePrisma(source: string): SchemaIr` and `parseSchema(source: string): SchemaIr`

`parseSchema` uses `parsePrisma` when the text matches `/^\s*model\s+/m`. Otherwise it uses `parseSql`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { parsePrisma } from "./parse-prisma";
import { parseSchema } from "./parse";

it("marks String? nullable and reads a relation", () => {
  const ir = parsePrisma(`
    model Employee {
      id    Int     @id
      notes String?
    }
    model PayrollItem {
      id         Int      @id
      employeeId Int
      employee   Employee @relation(fields: [employeeId], references: [id])
    }
  `);
  expect(ir.tables[0]!.columns[1]).toMatchObject({ name: "notes", nullable: true });
  expect(ir.tables[1]!.columns[1]).toMatchObject({
    name: "employeeId",
    references: { table: "Employee", column: "id" },
  });
  expect(parseSchema("CREATE TABLE employees (id INTEGER PRIMARY KEY);").tables[0]!.name).toBe(
    "employees",
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/schema/parse-prisma.test.ts`

Expected: FAIL with `parsePrisma` not defined.

- [ ] **Step 3: Write minimal implementation**

Parse each `model Name { ... }`. A field ending in `?` is nullable. `@id` sets `primaryKey` and `nullable: false`. Map `Int` to `int`, `String` to `text`, `Boolean` to `bool`, `Decimal` / `Float` to `numeric`, `DateTime` to `timestamp`. A line that contains `@relation(fields:` does not become its own column. It sets `references` on the field named inside `fields: [name]`, with `table` from the type name and `column` from `references: [id]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/parse-prisma.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/parse-prisma.ts src/schema/parse.ts src/schema/parse-prisma.test.ts
git commit -m "feat: parse a Prisma model into the same IR"
```

### Task 4: Bangladesh value checks

**Files:**
- Create: `src/locale/districts.ts`
- Create: `src/locale/bd.ts`
- Test: `src/locale/bd.test.ts`

**Interfaces:**
- Consumes: `Cell` from `src/schema/ir.ts`
- Produces: `DISTRICTS` (64 names, including `Dhaka`, `Sylhet`, `Chattogram`), `isBdMobile(value: string): boolean`, `isNid(value: string): boolean`, `repairRow(column: string, value: Cell, nullable: boolean): Cell`

`isBdMobile` accepts `01712345678`, `01812345678`, `01912345678`, and `+8801712345678`. It rejects `+1 202 555 0147` and `01612345678`. `isNid` accepts digit strings of length 10, 13, or 17 only.

`repairRow` keeps a valid mobile, a valid NID, and a district in `DISTRICTS`. It replaces an invalid mobile with `01712345678`, an invalid NID with `1234567890`, and an unknown district with `Dhaka`. Null stays null only when `nullable` is true. Null on a required column becomes `Fatema Akter` when the column name includes `name`, otherwise `Dhaka`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { DISTRICTS, isBdMobile, isNid, repairRow } from "./bd";

it("accepts local mobiles and replaces an unknown district", () => {
  expect(isBdMobile("01712345678")).toBe(true);
  expect(isBdMobile("+8801812345678")).toBe(true);
  expect(isBdMobile("+1 202 555 0147")).toBe(false);
  expect(isBdMobile("01612345678")).toBe(false);
  expect(isNid("1234567890")).toBe(true);
  expect(isNid("12345")).toBe(false);
  expect(DISTRICTS).toHaveLength(64);
  expect(DISTRICTS).toEqual(expect.arrayContaining(["Dhaka", "Sylhet", "Chattogram"]));
  expect(repairRow("district", "Springfield", false)).toBe("Dhaka");
  expect(repairRow("mobile", "+1 202 555 0147", false)).toBe("01712345678");
  expect(repairRow("notes", null, true)).toBeNull();
  expect(repairRow("name", null, false)).toBe("Fatema Akter");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/locale/bd.test.ts`

Expected: FAIL with `isBdMobile` not defined.

- [ ] **Step 3: Write minimal implementation**

`districts.ts` exports the 64 official names: Dhaka, Faridpur, Gazipur, Gopalganj, Kishoreganj, Madaripur, Manikganj, Munshiganj, Narayanganj, Narsingdi, Rajbari, Shariatpur, Tangail, Bandarban, Brahmanbaria, Chandpur, Chattogram, Cumilla, Cox's Bazar, Feni, Khagrachhari, Lakshmipur, Noakhali, Rangamati, Bagerhat, Chuadanga, Jashore, Jhenaidah, Khulna, Kushtia, Magura, Meherpur, Narail, Satkhira, Jamalpur, Mymensingh, Netrokona, Sherpur, Bogura, Joypurhat, Naogaon, Natore, Chapainawabganj, Pabna, Rajshahi, Sirajganj, Dinajpur, Gaibandha, Kurigram, Lalmonirhat, Nilphamari, Panchagarh, Rangpur, Thakurgaon, Habiganj, Moulvibazar, Sunamganj, Sylhet, Barguna, Barishal, Bhola, Jhalokati, Patuakhali, Pirojpur.

`bd.ts` re-exports `DISTRICTS`. Mobile regex: `/^(?:\+8801|01)[789]\d{8}$/`. NID regex: `/^\d{10}$|^\d{13}$|^\d{17}$/`. Column name checks are case-insensitive substrings: `mobile` or `phone`, `nid`, `district`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/locale/bd.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/locale/districts.ts src/locale/bd.ts src/locale/bd.test.ts
git commit -m "feat: check Bangladesh phone, NID, and district"
```

### Task 5: Child keys copy parent keys

**Files:**
- Create: `src/relations/keys.ts`
- Test: `src/relations/keys.test.ts`

**Interfaces:**
- Consumes: `SchemaIr`, `RowSet`
- Produces: `orderTables(ir: SchemaIr): string[]`, `assignKeys(ir: SchemaIr, rows: RowSet): RowSet`

`orderTables` lists a table after every table it references. `assignKeys` writes sequential integer primary keys starting at 1 per table, then sets each foreign key to a parent primary key from the same `RowSet`. It throws `Error` with message `missing parent rows` if the parent table has no rows.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import { assignKeys, orderTables } from "./keys";

const ir = parseSql(`
  CREATE TABLE payroll_items (
    id INTEGER PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id)
  );
  CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
`);

it("places employees before payroll_items and copies a real parent id", () => {
  expect(orderTables(ir)).toEqual(["employees", "payroll_items"]);
  const next = assignKeys(ir, {
    employees: [{ id: 999, name: "Fatema Akter" }],
    payroll_items: [{ id: 50, employee_id: 999 }],
  });
  expect(next.employees[0]!.id).toBe(1);
  expect(next.payroll_items[0]!.employee_id).toBe(1);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/relations/keys.test.ts`

Expected: FAIL with `assignKeys` not defined.

- [ ] **Step 3: Write minimal implementation**

Topological sort on `references`. Then, for each table in that order, assign `column = index + 1` on the primary-key column. For each foreign key, set the cell to `rows[references.table][index % parentLength][references.column]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/relations/keys.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/relations/keys.ts src/relations/keys.test.ts
git commit -m "feat: copy foreign keys from parent rows"
```

### Task 6: Model text must be exact JSON

**Files:**
- Create: `src/gemini/accept.ts`
- Test: `src/gemini/accept.test.ts`

**Interfaces:**
- Consumes: `Row`
- Produces: `acceptModelJson(text: string): { table: string; rows: Row[] }`

Throws `Error` with message `invalid model json` when the text has a fence, a thought marker (`"thought":true`), or trailing characters.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { acceptModelJson } from "./accept";

it("parses one JSON value and rejects extra text", () => {
  expect(
    acceptModelJson(
      '{"table":"employees","rows":[{"id":1,"name":"Fatema Akter","mobile":"01712345678"}]}',
    ).rows[0]!.name,
  ).toBe("Fatema Akter");
  expect(() => acceptModelJson('```json\n{"table":"employees","rows":[]}\n```')).toThrow(
    "invalid model json",
  );
  expect(() => acceptModelJson('{"table":"employees","rows":[]} trailing')).toThrow(
    "invalid model json",
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/gemini/accept.test.ts`

Expected: FAIL with `acceptModelJson` not defined.

- [ ] **Step 3: Write minimal implementation**

Trim the text. Throw when it includes a fence (`` ``` ``) or `"thought":true`. `JSON.parse` it. Require `table` to be a string and `rows` to be an array. Throw when `JSON.stringify(JSON.parse(trimmed))` is not a parse of the entire trimmed string (use a scan: `JSON.parse` then confirm the trimmed text does not continue past the parsed value). The fence and trailing cases must throw `invalid model json`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/gemini/accept.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/gemini/accept.ts src/gemini/accept.test.ts
git commit -m "feat: accept only an exact JSON model response"
```

### Task 7: One run, IR per table, keys fixed in code

**Files:**
- Create: `src/generate/run.ts`
- Test: `src/generate/run.test.ts`

**Interfaces:**
- Consumes: `parseSchema`, `validatePaste`, `validateRows`, `orderTables`, `assignKeys`, `repairRow`, `acceptModelJson`
- Produces:

```ts
export type ModelCall = {
  table: string;
  irJson: string;
  rows: number;
  parentKeys: Record<string, Array<string | number>>;
};

export async function generateRun(input: {
  source: string;
  rowsPerTable: number;
  callModel: (call: ModelCall) => Promise<string>;
}): Promise<{ rows: RowSet; sql: string; json: string; csv: Record<string, string> }>;
```

This is execution Task 21. `src/export/format.ts` already exists (Task 17). Return `sql`, `json`, and `csv` from the repaired rows. Do not import `@google/genai` in this file.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { generateRun } from "./run";

const source = `
  CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, mobile TEXT NOT NULL);
  CREATE TABLE payroll_items (
    id INTEGER PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id)
  );
`;

it("calls once per table with IR and overwrites the foreign key", async () => {
  const calls: string[] = [];
  const result = await generateRun({
    source,
    rowsPerTable: 1,
    callModel: async (call) => {
      calls.push(call.irJson);
      if (call.table === "employees") {
        return JSON.stringify({
          table: "employees",
          rows: [{ id: 9, name: "Fatema Akter", mobile: "01712345678" }],
        });
      }
      return JSON.stringify({
        table: "payroll_items",
        rows: [{ id: 9, employee_id: 999 }],
      });
    },
  });
  expect(calls).toHaveLength(2);
  expect(calls.join("\n")).not.toContain("CREATE TABLE");
  expect(result.rows.payroll_items[0]!.employee_id).toBe(result.rows.employees[0]!.id);
  expect(result.csv.employees).toContain("Fatema Akter");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/generate/run.test.ts`

Expected: FAIL with `generateRun` not defined.

- [ ] **Step 3: Write minimal implementation**

`validatePaste`, then `validateRows`, then `parseSchema`. Build placeholder rows of length `rowsPerTable` and run `assignKeys` so `parentKeys` contains the ids this run will use. `Promise.all` over `orderTables`. Each `callModel` receives `JSON.stringify` of that table's `TableIr` only, plus `rows` and the parent key lists that table references. `acceptModelJson` each body. `repairRow` every cell using the column name and `nullable`. `assignKeys` the combined `RowSet`. Return exports from the repaired rows: `{ rows, sql, json, csv }`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/generate/run.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/generate/run.ts src/generate/run.test.ts
git commit -m "feat: generate each table from IR and repair keys"
```

### Task 8: Gemini client retries once

**Files:**
- Create: `src/gemini/client.ts`
- Test: `src/gemini/client.test.ts`

**Interfaces:**
- Consumes: `limits`, `acceptModelJson`
- Produces: `generateTable(input: { apiKey: string; irJson: string; fetchImpl?: typeof fetch }): Promise<string>`

Before editing the request body, query Context7 library `/websites/ai_google_dev_gemini-api` for `generateContent` JSON schema and thinking level. The test uses `fetch`. Production posts to `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent` with header `x-goog-api-key`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { limits } from "../config/limits";
import { generateTable } from "./client";

it("retries one 429 and returns the JSON text", async () => {
  const attempts: RequestInit[] = [];
  const fetchImpl: typeof fetch = async (_url, init) => {
    attempts.push(init!);
    if (attempts.length === 1) {
      return new Response("busy", { status: 429, headers: { "retry-after": "0" } });
    }
    return Response.json({
      candidates: [
        { content: { parts: [{ text: '{"table":"employees","rows":[]}' }] } },
      ],
    });
  };
  const text = await generateTable({
    apiKey: "server-gemini",
    irJson: '{"name":"employees","columns":[]}',
    fetchImpl,
  });
  expect(text).toBe('{"table":"employees","rows":[]}');
  expect(attempts).toHaveLength(2);
  const body = JSON.parse(String(attempts[0]!.body));
  expect(body.generationConfig.maxOutputTokens).toBe(limits.maxOutputTokens);
  expect(body.generationConfig.temperature).toBe(0);
  expect(body.generationConfig.responseMimeType).toBe("application/json");
  expect(JSON.stringify(body)).not.toContain("CREATE TABLE");
  expect(String(attempts[0]!.headers && JSON.stringify(attempts[0]!.headers))).not.toContain(
    "server-gemini-in-body",
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/gemini/client.test.ts`

Expected: FAIL with `generateTable` not defined.

- [ ] **Step 3: Write minimal implementation**

POST `contents: [{ role: "user", parts: [{ text: irJson }] }]`. `generationConfig` sets `responseMimeType`, `temperature`, `maxOutputTokens` from `limits`, a `responseSchema` for `{ table: string, rows: object[] }`, and thinking config at `limits.thinkingLevel` with thoughts excluded. Abort with `AbortSignal.timeout(limits.geminiAbortMs)`. Send the key only as `x-goog-api-key`.

On 429 or 503, wait `Retry-After` seconds when the header is a positive number (`0` means no wait) and try once more. Read `parts[].text` and skip a part whose `thought` is true. Pass the text through `acceptModelJson` and return that text only when accept succeeds. A second failure, a safety block, or invalid JSON throws `Error` `model request failed`. Do not log `apiKey`, `irJson`, or the response body.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/gemini/client.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/gemini/client.ts src/gemini/client.test.ts
git commit -m "feat: call Gemini once per table with one retry"
```

### Task 9: Logs drop secrets

**Files:**
- Create: `src/config/redact.ts`
- Test: `src/config/redact.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `redact(message: string, secrets: string[]): string`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { redact } from "./redact";

it("replaces secret values and CREATE TABLE text", () => {
  const line = redact("key=server-gemini sql=CREATE TABLE employees (id int);", ["server-gemini"]);
  expect(line).not.toContain("server-gemini");
  expect(line).not.toContain("CREATE TABLE");
  expect(line).toContain("[redacted]");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/redact.test.ts`

Expected: FAIL with `redact` not defined.

- [ ] **Step 3: Write minimal implementation**

Replace each non-empty secret with `[redacted]`. Replace `/create\s+table[\s\S]*/i` and `/model\s+\w+[\s\S]*/i` with `[redacted]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/redact.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/config/redact.ts src/config/redact.test.ts
git commit -m "feat: redact secrets and schema text from logs"
```

### Task 10: Progress and preview

**Files:**
- Create: `src/ui/progress.ts`
- Test: `src/ui/progress.test.ts`
- Create: `src/ui/preview.ts`
- Test: `src/ui/preview.test.ts`
- Modify: `components/schema-form.tsx`
- Modify: `components/preview-panel.tsx`

**Interfaces:**
- Consumes: `copy.generating`, `copy.ready`, `orderTables`, `SchemaIr`, `RowSet`
- Produces: `progressLabel(step: { kind: "reading" } | { kind: "table"; table: string }): string` and `previewTabs(ir: SchemaIr, rows: RowSet): { table: string; rows: Row[] }[]`

- [ ] **Step 1: Write the failing test**

`src/ui/progress.test.ts`:

```ts
import { expect, it } from "vitest";
import { progressLabel } from "./progress";

it("names reading and then the real table", () => {
  expect(progressLabel({ kind: "reading" })).toBe("Reading schema");
  expect(progressLabel({ kind: "table", table: "departments" })).toBe("Generating departments");
});
```

`src/ui/preview.test.ts`:

```ts
import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import { previewTabs } from "./preview";

it("lists employees before payroll_items and keeps the shared id", () => {
  const ir = parseSql(`
    CREATE TABLE payroll_items (
      id INTEGER PRIMARY KEY,
      employee_id INTEGER NOT NULL REFERENCES employees(id)
    );
    CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  `);
  const tabs = previewTabs(ir, {
    payroll_items: [{ id: 1, employee_id: 1 }],
    employees: [{ id: 1, name: "Mohammad Abdullah Al Faruque Chowdhury" }],
  });
  expect(tabs.map((tab) => tab.table)).toEqual(["employees", "payroll_items"]);
  expect(tabs[1]!.rows[0]!.employee_id).toBe(tabs[0]!.rows[0]!.id);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/progress.test.ts`

Expected: FAIL with `progressLabel` not defined.

- [ ] **Step 3: Write minimal implementation**

`progressLabel` returns `Reading schema` or `Generating ${table}`. `previewTabs` maps `orderTables(ir)` to `{ table, rows: rows[table] ?? [] }`.

Add shadcn `skeleton`, `tabs`, and `alert` if they are missing. While `phase` is `running`, the button label is `copy.generating`, `aria-busy="true"`, and a second submit is ignored. `PreviewPanel` shows a skeleton and the progress label in `aria-live="polite"`. Skeleton animation is off under `prefers-reduced-motion: reduce`. After success, one tab per `previewTabs` entry, status `copy.ready`, and focus moves to the preview heading. The long name cell truncates and keeps the full string in `title`. On error, one alert shows `copy.runFailure`, focus moves to the alert, and the schema text stays.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/progress.test.ts src/ui/preview.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/progress.ts src/ui/progress.test.ts src/ui/preview.ts src/ui/preview.test.ts components/schema-form.tsx components/preview-panel.tsx components/ui
git commit -m "feat: preview parent tables and name the in-flight step"
```

### Task 11: POST /api/generate for a signed-in user

**Files:**
- Create: `app/api/generate/route.ts`
- Test: `src/generate/route-policy.test.ts`
- Modify: `components/schema-form.tsx`

**Interfaces:**
- Consumes: `readServerEnv`, `generateRun`, `generateTable`, `redact`, `copy.runFailure`
- Produces: the execution-plan Task 32 route. `401` when there is no session. `400` with the validate message. `429` when `runsLeft` is 0 or `tryStart` is false. `200` with `{ rows, sql, json, csv, runsLeft }`. `502` with `{ message: copy.runFailure }` when the model fails.

Do this only when execution Task 32 is the next task. Do not add the route during Feature 4. Do not insert `user_schemas` or `generation_history` here.

- [ ] **Step 1: Write the failing test**

```ts
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("keeps the key and the raw paste out of the route's model call site", () => {
  const route = readFileSync("app/api/generate/route.ts", "utf8");
  expect(route).toContain("generateRun");
  expect(route).toContain("readServerEnv");
  expect(route).toContain("tryStart");
  expect(route).toContain("runsLeft");
  expect(route).not.toContain("console.log");
  expect(route).not.toContain("execute_sql");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/generate/route-policy.test.ts`

Expected: FAIL because the route file does not exist.

- [ ] **Step 3: Write minimal implementation**

Read the route-handler guide under `node_modules/next/dist/docs/01-app/` before exporting `POST`. Body is `{ source: string; rowsPerTable: number }`. Require a Supabase session user or return `401`. Count `generation_history` rows for that user on `pacificDay(new Date())`. If `runsLeft` is 0, return `429` with `{ message: copy.quota(0) }`. If `inflight.tryStart(userId)` is false, return `429` with `{ message: copy.oneRun }`. Call `generateRun` with `callModel` bound to `generateTable` and `readServerEnv(process.env).GEMINI_API_KEY`. `finish` in `finally`. Return `{ rows, sql, json, csv, runsLeft }`. On failure, `redact` the server log line and return `copy.runFailure` with status `502`. Do not insert history. Do not return the prompt or the raw model body.

`SchemaForm` POSTs that JSON, sets `phase` to `running` then `ready` or `error`, and passes `rows` to `PreviewPanel`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/generate/route-policy.test.ts && pnpm test`

Expected: PASS

Sign in, paste the two-table schema, and generate. Confirm parent-first tabs and a shared id. Confirm the schema text is still in the textarea.

- [ ] **Step 5: Commit**

```bash
git add app/api/generate/route.ts src/generate/route-policy.test.ts components/schema-form.tsx components/preview-panel.tsx
git commit -m "feat: generate signed-in rows from compact IR"
```

---

## Feature 5 — Download

**Requirement:** FR-05. `.sql` INSERT text, a `.json` object, and one `.csv` per table come from the rows already on screen. Two or more tables download a zip of CSVs. A failed run has no file.

**Execution tasks:** 17, then 29. Formatters exist before `generateRun`. The download bar is after preview.

**Stop when:** After a successful two-table run, the three download controls save `deshimock-tables.sql`, `deshimock-tables.json`, and `deshimock-tables.zip`. The zip contains `employees.csv` and `payroll_items.csv`. A notes value `House 12, Road 4, Dhanmondi` is quoted in the CSV and kept as one SQL string. An error phase shows no download buttons. `pnpm test` passes.

### Task 1: SQL, JSON, and quoted CSV

**Files:**
- Create: `src/export/format.ts`
- Test: `src/export/format.test.ts`

**Interfaces:**
- Consumes: `SchemaIr`, `RowSet`
- Produces: `toSqlInserts(ir: SchemaIr, rows: RowSet): string`, `toJsonExport(rows: RowSet): string`, `toCsvByTable(rows: RowSet): Record<string, string>`, `downloadName(table: string, ext: "sql" | "json" | "csv"): string`

This is execution Task 17. Create the formatters before `generateRun`. Do not add `app/api/generate/route.ts` here. Task 21 is what calls these functions and returns `{ rows, sql, json, csv }`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import { downloadName, toCsvByTable, toJsonExport, toSqlInserts } from "./format";

it("quotes a comma and names the file from the table", () => {
  const ir = parseSql("CREATE TABLE employees (id INTEGER PRIMARY KEY, notes TEXT);");
  const rows = { employees: [{ id: 1, notes: "House 12, Road 4, Dhanmondi" }] };
  expect(toSqlInserts(ir, rows)).toContain(
    "INSERT INTO employees (id, notes) VALUES (1, 'House 12, Road 4, Dhanmondi');",
  );
  expect(JSON.parse(toJsonExport(rows)).employees[0].notes).toBe("House 12, Road 4, Dhanmondi");
  expect(toCsvByTable(rows).employees).toContain('"House 12, Road 4, Dhanmondi"');
  expect(downloadName("Employees", "csv")).toBe("deshimock-employees.csv");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/export/format.test.ts`

Expected: FAIL with `toCsvByTable` not defined.

- [ ] **Step 3: Write minimal implementation**

SQL strings escape `'` as `''`. Null is `NULL`. CSV wraps a field in double quotes when it contains a comma, quote, or newline, and doubles inner quotes. JSON is `JSON.stringify(rows)`. `downloadName` lowercases the table, replaces non-alphanumerics with `-`, and prefixes `deshimock-`.

`generateRun` (execution Task 21) calls these three functions on the repaired rows. Do not edit the generate route in this task.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/export/format.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/export/format.ts src/export/format.test.ts
git commit -m "feat: format SQL, JSON, and quoted CSV from rows"
```

### Task 2: Download bar

**Files:**
- Create: `src/export/zip.ts`
- Test: `src/export/zip.test.ts`
- Create: `src/ui/downloads.ts`
- Test: `src/ui/downloads.test.ts`
- Create: `components/download-bar.tsx`
- Modify: `components/preview-panel.tsx`

**Interfaces:**
- Consumes: `downloadName`, `toCsvByTable`
- Produces: `zipCsvs(files: Record<string, string>): Uint8Array` and `downloadPlan(tables: string[]): { sql: string; json: string; csv: { kind: "file"; name: string } | { kind: "zip"; name: string } }`

- [ ] **Step 1: Write the failing test**

`src/ui/downloads.test.ts`:

```ts
import { expect, it } from "vitest";
import { downloadPlan } from "./downloads";

it("downloads one CSV for one table and a zip for two", () => {
  expect(downloadPlan(["Employees"]).csv).toEqual({
    kind: "file",
    name: "deshimock-employees.csv",
  });
  expect(downloadPlan(["employees", "payroll_items"])).toEqual({
    sql: "deshimock-tables.sql",
    json: "deshimock-tables.json",
    csv: { kind: "zip", name: "deshimock-tables.zip" },
  });
});
```

`src/export/zip.test.ts`:

```ts
import { expect, it } from "vitest";
import { unzipSync } from "fflate";
import { zipCsvs } from "./zip";

it("packs both CSV names into the archive", () => {
  const archive = zipCsvs({
    "employees.csv": "id,notes\n",
    "payroll_items.csv": "id\n",
  });
  expect(Object.keys(unzipSync(archive)).sort()).toEqual([
    "employees.csv",
    "payroll_items.csv",
  ]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/downloads.test.ts`

Expected: FAIL with `downloadPlan` not defined.

- [ ] **Step 3: Write minimal implementation**

Add dependency `fflate`. `zipCsvs` uses `zipSync` and `strToU8`. One table: `sql` and `json` use `downloadName` of that table, and `csv` is `{ kind: "file", name: downloadName(table, "csv") }`. Two or more tables: `deshimock-tables.sql`, `deshimock-tables.json`, and `{ kind: "zip", name: "deshimock-tables.zip" }`.

`DownloadBar` is a client component. It builds the files from the in-memory `generateRun` result. It renders three buttons. A failed phase does not render `DownloadBar`. `PreviewPanel` mounts it only when `showDownloads` is true.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/downloads.test.ts src/export/zip.test.ts`

Expected: PASS

Generate two tables in the browser and download each control. Open the zip and confirm both CSV names. Generate a failure (disconnect is enough) and confirm the buttons are absent.

- [ ] **Step 5: Commit**

```bash
git add src/export/zip.ts src/export/zip.test.ts src/ui/downloads.ts src/ui/downloads.test.ts components/download-bar.tsx components/preview-panel.tsx package.json pnpm-lock.yaml
git commit -m "feat: download SQL, JSON, and per-table CSV"
```

---

## Feature 6 — History and daily cap

**Requirement:** FR-06 history and the section 8 caps. A finished run is stored for the signed-in user. Opening it again does not call Gemini. The header counts down from 20 on the Pacific calendar day. One run per user is in flight.

**Execution tasks:** 18, 19, 31, and 33. The daily cap on the route is Task 32. Save and Run again are Task 33.

**Stop when:** After Generate, a schema name field appears, defaulted from the first table name. Save stores the run. `/history` lists it newest first. Open shows `Saved run. No new generation.`, the same preview, and the same downloads, with Generate hidden. The history route file does not mention Gemini. The 21st success returns `429` and the header reads `0 of 20 runs left today` plus the Pacific reset sentence. A second Generate while one is running returns `429` with `copy.oneRun`. `Run again` starts a new generation and spends one of the 20. `pnpm test` passes.

RLS has no update policy. Save is an insert. The name is chosen in that insert, after the rows are already on screen.

### Task 1: Pacific day and one in-flight run

**Files:**
- Create: `src/quota/pacific.ts`
- Test: `src/quota/pacific.test.ts`
- Create: `src/quota/inflight.ts`
- Test: `src/quota/inflight.test.ts`

**Interfaces:**
- Consumes: `limits.runsPerPacificDay`
- Produces: `pacificDay(date: Date): string` as `YYYY-MM-DD` in `America/Los_Angeles`, `runsLeft(successfulToday: number): number`, and `createInflight(): { tryStart(userId: string): boolean; finish(userId: string): void }`

- [ ] **Step 1: Write the failing test**

`src/quota/pacific.test.ts`:

```ts
import { expect, it } from "vitest";
import { pacificDay, runsLeft } from "./pacific";

it("rolls the day at Pacific midnight and counts down from 20", () => {
  expect(pacificDay(new Date("2026-10-06T06:59:00.000Z"))).toBe("2026-10-05");
  expect(pacificDay(new Date("2026-10-06T07:00:00.000Z"))).toBe("2026-10-06");
  expect(runsLeft(0)).toBe(20);
  expect(runsLeft(20)).toBe(0);
  expect(runsLeft(21)).toBe(0);
});
```

`2026-10-06T07:00:00.000Z` is midnight in Pacific daylight time (UTC-7). Format with `Intl.DateTimeFormat` and `timeZone: "America/Los_Angeles"`. If that instant is wrong for the date, fix the expected UTC instant so the two samples still sit on each side of Pacific midnight. Do not hardcode a fixed offset.

`src/quota/inflight.test.ts`:

```ts
import { expect, it } from "vitest";
import { createInflight } from "./inflight";

it("blocks a second start until finish", () => {
  const gate = createInflight();
  expect(gate.tryStart("user-1")).toBe(true);
  expect(gate.tryStart("user-1")).toBe(false);
  expect(gate.tryStart("user-2")).toBe(true);
  gate.finish("user-1");
  expect(gate.tryStart("user-1")).toBe(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/quota/pacific.test.ts`

Expected: FAIL with `pacificDay` not defined.

- [ ] **Step 3: Write minimal implementation**

`pacificDay` formats with `en-CA` and `timeZone: "America/Los_Angeles"`. `runsLeft` is `Math.max(0, limits.runsPerPacificDay - successfulToday)`. `createInflight` holds a `Set<string>`. `tryStart` returns false when the id is present. `finish` deletes it. Keep one module-level gate in `inflight.ts` as `inflight` for the route to share inside one server instance.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/quota/pacific.test.ts src/quota/inflight.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/quota/pacific.ts src/quota/pacific.test.ts src/quota/inflight.ts src/quota/inflight.test.ts
git commit -m "feat: count Pacific-day runs and one in-flight job"
```

### Task 2: Generate enforces the cap and can be saved

The `429` checks are execution Task 32, in the same commit as the generate route. `POST /api/history` and the name field are execution Task 33. Do not insert history from `POST /api/generate`.

**Files:**
- Modify: `app/api/generate/route.ts`
- Modify: `src/generate/route-policy.test.ts`
- Create: `app/api/history/route.ts`
- Modify: `components/schema-form.tsx`
- Modify: `components/app-header.tsx`

**Interfaces:**
- Consumes: `runsLeft`, `pacificDay`, `inflight`, `copy.oneRun`, `copy.quota`, `copy.storage`, `copy.schemaNameLabel`, `copy.saveSchema`
- Produces: `POST /api/generate` status `429` with `{ message: copy.oneRun }` when `tryStart` is false, or `{ message: copy.quota(0) }` when `runsLeft` is 0. Status `200` adds `runsLeft`. `POST /api/history` inserts `user_schemas` and `generation_history` for the session user and returns `{ id: string }`.

- [ ] **Step 1: Write the failing test**

Extend `src/generate/route-policy.test.ts`:

```ts
it("checks the daily cap and does not execute the paste", () => {
  const route = readFileSync("app/api/generate/route.ts", "utf8");
  expect(route).toContain("tryStart");
  expect(route).toContain("runsLeft");
  expect(route).toContain("finish");
  const save = readFileSync("app/api/history/route.ts", "utf8");
  expect(save).not.toContain("gemini");
  expect(save).not.toContain("generateTable");
  expect(save).not.toContain("execute_sql");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/generate/route-policy.test.ts`

Expected: FAIL because `app/api/history/route.ts` does not exist yet, or it has no `POST`. `tryStart` is already required by execution Task 32.

- [ ] **Step 3: Write minimal implementation**

Leave the Task 32 `429` contract in place. `AppHeader` shows `copy.quota(runsLeft)` and `copy.quotaReset` from the generate response.

`POST /api/history` reads `{ schemaName: string; source: string; rowsPerTable: number; sql: string; json: string; csv: Record<string, string> }`. Require a session. Insert `user_schemas` (`schema_name`, `raw_sql`) then `generation_history` (`user_schema_id`, `rows_per_table`, `sql_export`, `json_export`, `csv_export` as `JSON.stringify(csv)`). Return the history id.

After a successful generate, `SchemaForm` shows a name field labeled `copy.schemaNameLabel`, defaulted to the first table name, the sentence `copy.storage`, and a `copy.saveSchema` button. That button POSTs `/api/history`. `AppHeader` shows `copy.quota(runsLeft)` from the generate response.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/generate/route-policy.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/api/generate/route.ts app/api/history/route.ts src/generate/route-policy.test.ts components/schema-form.tsx components/app-header.tsx
git commit -m "feat: cap daily runs and save a named schema"
```

### Task 3: History list and saved run

**Files:**
- Create: `src/ui/history.ts`
- Test: `src/ui/history.test.ts`
- Create: `components/history-table.tsx`
- Create: `components/run-view.tsx`
- Create: `app/history/page.tsx`
- Create: `app/history/[id]/page.tsx`
- Create: `app/api/history/[id]/route.ts`

**Interfaces:**
- Consumes: `copy.savedRun`, `copy.historyTitle`, `RowSet`
- Produces: `historyBanner(): string`, `sortHistory<T extends { createdAt: string }>(rows: T[]): T[]`

`GET /api/history` returns the user's rows, newest first: `id`, `schemaName`, `rowsPerTable`, `createdAt`. `GET /api/history/[id]` returns the stored `sql`, `json`, `csv`, and `rowsPerTable` for `auth.uid()`. The route file does not import `src/gemini/client.ts`.

- [ ] **Step 1: Write the failing test**

```ts
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { historyBanner, sortHistory } from "./history";

it("sorts newest first and does not call Gemini on reopen", () => {
  expect(historyBanner()).toBe("Saved run. No new generation.");
  expect(
    sortHistory([
      { createdAt: "2026-10-05T00:00:00.000Z", id: "old" },
      { createdAt: "2026-10-05T01:00:00.000Z", id: "new" },
    ]).map((row) => row.id),
  ).toEqual(["new", "old"]);
  const route = readFileSync("app/api/history/[id]/route.ts", "utf8");
  expect(route).not.toContain("gemini");
  expect(route).not.toContain("generateTable");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: FAIL because the module and route do not exist.

- [ ] **Step 3: Write minimal implementation**

`sortHistory` sorts by `createdAt` descending. `historyBanner` returns `copy.savedRun`.

Add shadcn `table` before `HistoryTable` uses it. `app/history/page.tsx` imports `HistoryTable` only. Columns: schema name, rows per table, time, and an Open link to `/history/[id]`. The `h1` is `copy.historyTitle`.

`app/history/[id]/page.tsx` imports `RunView` only. `params` is a Promise: `const { id } = await params`. `RunView` composes `PreviewPanel` and `DownloadBar`, shows `historyBanner()`, and does not render Generate.

The detail route selects `sql_export`, `json_export`, `csv_export`, and `rows_per_table` where `id` matches and `user_id` is the session user. Parse `csv_export` with `JSON.parse`. Rebuild preview rows from `json_export`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: PASS

Save a run, open `/history`, open the row, and download again. Confirm the network log has no request to `generativelanguage.googleapis.com`.

- [ ] **Step 5: Commit**

```bash
git add src/ui/history.ts src/ui/history.test.ts components/history-table.tsx components/run-view.tsx app/history/page.tsx app/history/[id]/page.tsx app/api/history/route.ts app/api/history/[id]/route.ts components/ui/table.tsx
git commit -m "feat: reopen a saved run without calling Gemini"
```

### Task 4: Saved schemas and Run again

**Files:**
- Create: `src/ui/saved-schemas.ts`
- Test: `src/ui/saved-schemas.test.ts`
- Modify: `components/schema-form.tsx`
- Modify: `components/run-view.tsx`
- Modify: `app/api/history/[id]/route.ts`

**Interfaces:**
- Consumes: `copy.runAgain`
- Produces: `defaultSchemaName(tableNames: string[]): string` and `savedSchemaOptions(rows: { id: string; schemaName: string; createdAt: string }[]): { id: string; schemaName: string }[]`

`defaultSchemaName` returns the first table name, or `Schema` when the list is empty. `savedSchemaOptions` is newest first.

`GET /api/history/[id]` also returns `source` and `rowsPerTable` from the joined `user_schemas` row so Run again can call `POST /api/generate` with that text. That call counts against the daily 20.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { defaultSchemaName, savedSchemaOptions } from "./saved-schemas";

it("defaults the name from the first table and lists saved schemas newest first", () => {
  expect(defaultSchemaName(["employees", "payroll_items"])).toBe("employees");
  expect(defaultSchemaName([])).toBe("Schema");
  expect(
    savedSchemaOptions([
      { id: "old", schemaName: "HRMS", createdAt: "2026-10-05T00:00:00.000Z" },
      { id: "new", schemaName: "Payroll", createdAt: "2026-10-05T01:00:00.000Z" },
    ]).map((row) => row.schemaName),
  ).toEqual(["Payroll", "HRMS"]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/saved-schemas.test.ts`

Expected: FAIL with `defaultSchemaName` not defined.

- [ ] **Step 3: Write minimal implementation**

Implement the two functions. `SchemaForm` loads `GET /api/history` and renders a select of `savedSchemaOptions` above the textarea. Choosing one loads that history row's `source` into the textarea. The name field after a successful run uses `defaultSchemaName`.

`RunView` renders a `copy.runAgain` button. The click POSTs `/api/generate` with the stored source and row count, then POSTs `/api/history` with `defaultSchemaName` and the new exports, then navigates to `/history/` plus the new id. That spends one of the 20. The original history row still shows `copy.savedRun`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test && pnpm test -- src/ui/saved-schemas.test.ts`

Expected: PASS

Walk the keyboard path: sign in, paste, generate, save, switch tabs, download, open history, Run again. Record contrast for body text, helper text, the emerald button label, and the textarea edge.

- [ ] **Step 5: Commit**

```bash
git add src/ui/saved-schemas.ts src/ui/saved-schemas.test.ts components/schema-form.tsx components/run-view.tsx app/api/history/[id]/route.ts
git commit -m "feat: reload a saved schema and run it again"
```

---

## Self-review

| Spec | Feature |
| --- | --- |
| FR-01 paste SQL and Prisma | 3, and Feature 4 Tasks 1–3 |
| FR-02 compact IR, then Gemini fills values | Feature 4 |
| FR-03 Bangladesh phone, NID, district | Feature 4 Task 4 and Task 7 |
| FR-04 real foreign keys | Feature 4 Tasks 2, 5, and 7 |
| FR-05 sql, json, csv, zip | Feature 5 |
| FR-06 email/password | Feature 2 |
| FR-06 history, saved schema, no second Gemini call | Feature 6 |
| Section 8 caps | Features 1, 3, 4, and 6 |
| Secrets stay server-side | Features 1 and 2, Feature 4 Task 9 |
| Never execute pasted SQL | Feature 2 migration test, Feature 4 and 6 route tests |
| UI build order in `docs/ui.md` | Execution tasks 1 through 33, in that order |
| WCAG contrast pairs | Feature 1 Task 3, checked again at the end of Feature 6 |

Placeholder scan: every task names the test, the function, and the command. `fflate` is the zip library in Feature 5. The live Supabase migration is an operator step, not a test.

Type check: `SchemaIr`, `RowSet`, `validatePaste`, `validateRows`, `parseSchema`, `assignKeys`, `orderTables`, `generateRun`, `generateTable`, `readServerEnv`, `limits`, and `copy` keep these names from the feature that introduces them.
