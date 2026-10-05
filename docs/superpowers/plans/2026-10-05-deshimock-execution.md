# DeshiMock Execution Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> Implement **this file**, Tasks 1 through 33, in order. [2026-10-05-deshimock-features.md](./2026-10-05-deshimock-features.md) groups the same tasks by feature. It is not a second sequence.

**Goal:** Ship a signed-in workbench where a Bangladesh developer pastes SQL or Prisma, gets relational mock rows, and downloads `.sql`, `.json`, and `.csv`, with server configuration that fails closed and shows the same limits the API enforces.

**Architecture:** Pure TypeScript in `src/` owns limits, copy, schema IR, Bangladesh checks, keys, exports, quota, and the generation orchestrator. Next.js route handlers and `proxy.ts` call those modules. The browser receives only the publishable Supabase key, the shared limits, and the shared copy. Gemini runs server-side, one compact IR call per table. Pages import product components. Product components compose shadcn primitives.

**Tech Stack:** Next.js 16.3 App Router, React 19, Tailwind 4, Vitest 5, `@supabase/ssr`, `@google/genai` model `gemini-3-flash-preview`, pnpm.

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

## File structure

| File | Responsibility |
| --- | --- |
| `src/config/env.ts` | Read server env. Fail if a required name is missing or a secret is marked public. |
| `src/config/limits.ts` | Numeric caps shared by the header, the form, and the route. |
| `src/config/copy.ts` | Exact UI sentences from `docs/ui.md`. |
| `src/config/contrast.ts` | WCAG contrast used to lock token pairs. |
| `src/config/tokens.ts` | Token pairs the shell and the contrast test share. |
| `src/config/headers.ts` | Response headers. Browser CSP does not allow the Gemini host. |
| `src/config/redact.ts` | Log lines drop secrets and schema text. |
| `src/config/public-error.ts` | Sentence shown when a route throws. Digest only. |
| `src/config/shell.ts` | Title, language, and `dark` class the layout renders. |
| `src/schema/validate-paste.ts` | 100 KB and 8 tables. Text stays in the field. |
| `src/schema/validate-rows.ts` | Whole number from 1 to 100. |
| `src/schema/ir.ts` | `TableIr` and `ColumnIr` types. |
| `src/schema/parse-sql.ts` | `CREATE TABLE` text to IR. |
| `src/schema/parse-prisma.ts` | Prisma `model` text to IR. |
| `src/schema/parse.ts` | Pick SQL or Prisma. |
| `src/locale/bd.ts` | Phone, NID, district, address, money, null rules. |
| `src/locale/districts.ts` | The 64 official district names. |
| `src/relations/keys.ts` | Parents first. Foreign keys copied from generated parent keys. |
| `src/export/format.ts` | SQL `INSERT`, JSON, quoted CSV. |
| `src/export/zip.ts` | Multi-table CSV archive (`fflate`). |
| `src/quota/pacific.ts` | Pacific calendar day and remaining runs. |
| `src/quota/inflight.ts` | One run per user id. |
| `src/gemini/accept.ts` | Accept exact JSON. Reject thoughts, fences, and extra text. |
| `src/gemini/client.ts` | One `generateContent` per table. One retry on 429 or 503. |
| `src/generate/run.ts` | Validate, parse, call once per table with IR, repair keys in code, export. |
| `src/auth/gate.ts` | Redirect decision for `proxy.ts`. |
| `supabase/migrations/0001_deshimock.sql` | Tables and RLS. Written to disk. Not executed from the agent. |
| `app/layout.tsx`, `app/globals.css`, `app/error.tsx` | Shell, tokens, safe error. |
| `next.config.ts` | `poweredByHeader: false`, headers from `src/config/headers.ts`, `reactCompiler: true`. |
| `.env.example` | Names only. No values. |
| `src/ui/workbench-state.ts` | Generate disabled, field message, downloads visible. |
| `src/ui/progress.ts` | `Reading schema`, then `Generating <table>`. |
| `src/ui/preview.ts` | Parent tabs first. |
| `src/ui/downloads.ts` | One CSV, or a zip name when there are two tables. |
| `src/ui/auth-state.ts` | Empty email and password errors. |
| `src/ui/history.ts` | Newest first. Banner for a saved run. |
| `src/ui/saved-schemas.ts` | Default name and newest-first saved schemas. |
| `components/*` | Product UI. Created in the UI tasks. |
| `app/api/generate/route.ts` | Session, quota, one in-flight run, IR-only generation. No history insert. |
| `app/api/history/route.ts` | `GET` list. `POST` save after the user names the schema. |
| `app/api/history/[id]/route.ts` | Stored exports for the owner. No Gemini. |
| `proxy.ts` | Session gate. Matcher skips `_next/static`, `_next/image`, and files with an extension. |

Later tasks consume these names. Do not rename them in a later task.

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

---

### Task 1: Server environment fails closed

**Files:**
- Create: `src/config/env.ts`
- Test: `src/config/env.test.ts`
- Create: `.env.example`

**Interfaces:**
- Consumes: nothing
- Produces: `ConfigError`, `readServerEnv(source: NodeJS.ProcessEnv): ServerEnv`, `ServerEnv` with `GEMINI_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

- [x] **Step 1: Write the failing test**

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

  it("names every missing or blank variable and does not include a value", () => {
    expect(() =>
      readServerEnv({ ...complete, GEMINI_API_KEY: "  ", SUPABASE_SERVICE_ROLE_KEY: "" }),
    ).toThrow(ConfigError);
    try {
      readServerEnv({ NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co" });
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigError);
      expect((error as ConfigError).missing).toEqual([
        "GEMINI_API_KEY",
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "SUPABASE_SERVICE_ROLE_KEY",
      ]);
      expect((error as Error).message).not.toContain("publishable");
      expect((error as Error).message).not.toContain("service-role");
    }
  });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/env.test.ts`

Expected: FAIL with `readServerEnv` not defined.

- [x] **Step 3: Write minimal implementation**

```ts
const REQUIRED = [
  "GEMINI_API_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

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
  if (missing.length > 0) throw new ConfigError([...missing]);
  return {
    GEMINI_API_KEY: source.GEMINI_API_KEY!.trim(),
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL!.trim(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: source.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!.trim(),
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY!.trim(),
  };
}
```

`.env.example` contains the four names, each with an empty value, plus comments that `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are server-only.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/env.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/env.ts src/config/env.test.ts .env.example
git commit -m "feat: fail closed when server configuration is missing"
```

---

### Task 2: A public environment name cannot carry a secret

**Files:**
- Modify: `src/config/env.ts`
- Test: `src/config/env.test.ts`

**Interfaces:**
- Consumes: `readServerEnv`
- Produces: `readServerEnv` also throws `ConfigError` when `NEXT_PUBLIC_GEMINI_API_KEY` or `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` is non-empty. `missing` lists that public name.

- [x] **Step 1: Write the failing test**

```ts
it("rejects a secret placed on a NEXT_PUBLIC name", () => {
  expect(() =>
    readServerEnv({
      ...complete,
      NEXT_PUBLIC_GEMINI_API_KEY: "leaked",
    }),
  ).toThrow(ConfigError);
  try {
    readServerEnv({ ...complete, NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "leaked" });
  } catch (error) {
    expect((error as ConfigError).missing).toContain(
      "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY",
    );
    expect((error as Error).message).not.toContain("leaked");
  }
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/env.test.ts`

Expected: FAIL because `readServerEnv(complete + public secret)` returns.

- [x] **Step 3: Write minimal implementation**

After the missing-name check, collect any non-empty `NEXT_PUBLIC_GEMINI_API_KEY` or `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` and throw `ConfigError` with those names.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/env.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/env.ts src/config/env.test.ts
git commit -m "feat: reject secrets stored in public environment names"
```

---

### Task 3: One limits module for the header and the API

**Files:**
- Create: `src/config/limits.ts`
- Test: `src/config/limits.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `limits` object with `maxSchemaBytes: 102_400`, `maxTables: 8`, `defaultRows: 20`, `maxRows: 100`, `runsPerPacificDay: 20`, `geminiAbortMs: 6_000`, `runBudgetMs: 8_000`, `maxOutputTokens: 8192`, `model: "gemini-3-flash-preview"`, `temperature: 0`, `thinkingLevel: "minimal"`

- [x] **Step 1: Write the failing test**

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

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/limits.test.ts`

Expected: FAIL with cannot find module `./limits`.

- [x] **Step 3: Write minimal implementation**

Export `limits` as a `as const` object with those exact fields. No other model string in this file.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/limits.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/limits.ts src/config/limits.test.ts
git commit -m "feat: share generation caps between the UI and the API"
```

---

### Task 4: User-facing copy is one module

**Files:**
- Create: `src/config/copy.ts`
- Test: `src/config/copy.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `copy` with the sentences below. UI tasks import `copy`. They do not retype these strings.

- [x] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "./copy";

it("uses the workbench sentences", () => {
  expect(copy.schemaHelper).toBe("SQL CREATE TABLE or Prisma. We parse it. We do not run it.");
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
  expect(copy.signUpTitle).toBe("Sign up");
  expect(copy.productName).toBe("DeshiMock");
  expect(copy.emailRequired).toBe("Enter an email address.");
  expect(copy.passwordRequired).toBe("Enter a password.");
  expect(copy.schemaNameLabel).toBe("Schema name");
  expect(copy.saveSchema).toBe("Save");
  expect(copy.runAgain).toBe("Run again");
  expect(copy.tryAgain).toBe("Try again");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/copy.test.ts`

Expected: FAIL with cannot find module `./copy`.

- [x] **Step 3: Write minimal implementation**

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
  emailRequired: "Enter an email address.",
  passwordRequired: "Enter a password.",
  tryAgain: "Try again",
  configFailure: "DeshiMock is not available right now. Try again in a few minutes.",
  runFailure: "This run did not finish. Your schema is still here.",
};
```

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/copy.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/copy.ts src/config/copy.test.ts
git commit -m "feat: keep workbench sentences in one module"
```

---

### Task 5: Token pairs meet WCAG contrast

**Files:**
- Create: `src/config/contrast.ts`
- Create: `src/config/tokens.ts`
- Test: `src/config/tokens.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `contrastRatio(foreground: string, background: string): number`, `tokens` with `background: "#0a0a0a"`, `card: "#111111"`, `border: "#27272a"`, `foreground: "#fafafa"`, `mutedForeground: "#a1a1aa"`, `primary: "#34d399"`, `primaryForeground: "#052e16"`, `input: "#8a8a93"`

`tokens.input` is the textarea edge. `#27272a` on `#111111` is about 1.3:1, so the field edge uses `#8a8a93`, which clears 3:1 on `#111111`. Panel separators keep `tokens.border`.

- [x] **Step 1: Write the failing test**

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

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/tokens.test.ts`

Expected: FAIL with cannot find module `./contrast`.

- [x] **Step 3: Write minimal implementation**

`contrastRatio` parses `#rrggbb`, converts sRGB to linear (`c/12.92` when `c <= 0.04045`, else `((c + 0.055) / 1.055) ** 2.4`), computes relative luminance with `0.2126 R + 0.7152 G + 0.0722 B`, then `(lighter + 0.05) / (darker + 0.05)`.

`tokens` is the object in Interfaces.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/tokens.test.ts`

Expected: PASS. If `primaryForeground` on `primary` is under 4.5, darken `primaryForeground` until this test passes. Do not change `background`, `card`, or `foreground`.

- [x] **Step 5: Commit**

```bash
git add src/config/contrast.ts src/config/tokens.ts src/config/tokens.test.ts
git commit -m "feat: lock color tokens to WCAG contrast pairs"
```

---

### Task 6: Browser responses do not call Gemini

**Files:**
- Create: `src/config/headers.ts`
- Test: `src/config/headers.test.ts`
- Modify: `next.config.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `securityHeaders(supabaseOrigin: string): { key: string; value: string }[]`

- [x] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { securityHeaders } from "./headers";

it("sets browser headers that omit the Gemini host", () => {
  const headers = Object.fromEntries(
    securityHeaders("https://example.supabase.co").map((header) => [header.key, header.value]),
  );
  expect(headers["X-Content-Type-Options"]).toBe("nosniff");
  expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["X-Frame-Options"]).toBe("DENY");
  expect(headers["Permissions-Policy"]).toBe("camera=(), microphone=(), geolocation=()");
  expect(headers["Content-Security-Policy"]).toContain("connect-src 'self' https://example.supabase.co");
  expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
  expect(headers["Content-Security-Policy"]).not.toContain("googleapis.com");
  expect(headers["Content-Security-Policy"]).not.toContain("generativelanguage");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/headers.test.ts`

Expected: FAIL with cannot find module `./headers`.

- [x] **Step 3: Write minimal implementation**

`securityHeaders` returns those five headers. CSP value:

```ts
[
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
].join("; ")
```

`next.config.ts` keeps `reactCompiler: true`, sets `poweredByHeader: false`, and `headers()` returns `[{ source: "/:path*", headers: securityHeaders(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://*.supabase.co") }]`. Read `node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/headers.md` before editing `headers()`.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/headers.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/headers.ts src/config/headers.test.ts next.config.ts
git commit -m "feat: send security headers that keep Gemini off the browser"
```

---

### Task 7: Logs drop secrets and schema text

**Files:**
- Create: `src/config/redact.ts`
- Test: `src/config/redact.test.ts`

**Interfaces:**
- Consumes: `ServerEnv` field names
- Produces: `redact(message: string, secrets: string[]): string`

- [x] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { redact } from "./redact";

it("replaces secret values and CREATE TABLE text", () => {
  const line = redact(
    "key=server-gemini sql=CREATE TABLE employees (id int);",
    ["server-gemini"],
  );
  expect(line).not.toContain("server-gemini");
  expect(line).not.toContain("CREATE TABLE");
  expect(line).toContain("[redacted]");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/redact.test.ts`

Expected: FAIL with `redact` not defined.

- [x] **Step 3: Write minimal implementation**

Replace each non-empty secret with `[redacted]`. Replace `/create\s+table[\s\S]*/i` and `/model\s+\w+[\s\S]*/i` with `[redacted]`.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/redact.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/redact.ts src/config/redact.test.ts
git commit -m "feat: redact secrets and schema text from logs"
```

---

### Task 8: A thrown error becomes one sentence

**Files:**
- Create: `src/config/public-error.ts`
- Test: `src/config/public-error.test.ts`
- Create: `app/error.tsx`

**Interfaces:**
- Consumes: `copy.configFailure`, `copy.runFailure`
- Produces: `publicErrorMessage(kind: "config" | "run"): string`. `app/error.tsx` renders that sentence plus a button that calls `reset`. It does not render `error.message` or `error.stack`.

- [x] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "./copy";
import { publicErrorMessage } from "./public-error";

it("returns a sentence and hides the thrown message", () => {
  expect(publicErrorMessage("config")).toBe(copy.configFailure);
  expect(publicErrorMessage("run")).toBe(copy.runFailure);
  expect(publicErrorMessage("run")).not.toContain("GEMINI");
  expect(publicErrorMessage("run")).not.toContain("stack");
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/public-error.test.ts`

Expected: FAIL with `publicErrorMessage` not defined.

- [x] **Step 3: Write minimal implementation**

```ts
import { copy } from "./copy";

export function publicErrorMessage(kind: "config" | "run"): string {
  return kind === "config" ? copy.configFailure : copy.runFailure;
}
```

`app/error.tsx` is a client component because Next.js 16 requires it. Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md`. Props are `error: Error & { digest?: string }` and `reset: () => void`. Render `publicErrorMessage("run")` in an `h1` and a button labeled `copy.tryAgain` whose `onClick` is `reset`. Do not pass `error.message` into the tree. `console.error` may log `error.digest` only.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/public-error.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/public-error.ts src/config/public-error.test.ts app/error.tsx
git commit -m "feat: show a single sentence when a page throws"
```

---

### Task 9: Shell contract is DeshiMock, English, dark

**Files:**
- Create: `src/config/shell.ts`
- Test: `src/config/shell.test.ts`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Modify: `app/page.tsx`

**Interfaces:**
- Consumes: `copy.productName`, `tokens`
- Produces: `shell` with `title: "DeshiMock"`, `lang: "en"`, `htmlClass: "dark"`

- [x] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { shell } from "./shell";

it("sets the document contract", () => {
  expect(shell).toEqual({ title: "DeshiMock", lang: "en", htmlClass: "dark" });
});
```

- [x] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/config/shell.test.ts`

Expected: FAIL with cannot find module `./shell`.

- [x] **Step 3: Write minimal implementation**

`shell` exports that object.

`app/layout.tsx` uses Geist and Geist Mono from `next/font/google` on CSS variables `--font-geist-sans` and `--font-geist-mono`. `html` has `lang={shell.lang}` and `className` including `shell.htmlClass`. Metadata title is `shell.title`. Body uses the sans variable, weight 400. Remove the starter marketing page: `app/page.tsx` returns `null` until Task 25 mounts the workbench. Delete the `prefers-color-scheme` light block from `app/globals.css`. Set `--background`, `--card`, `--border`, `--foreground`, `--muted-foreground`, `--primary`, `--primary-foreground`, and `--input` from `tokens`. `body` background is `var(--background)`, color is `var(--foreground)`, font-family is `var(--font-geist-sans)`.

- [x] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/config/shell.test.ts`

Expected: PASS

- [x] **Step 5: Commit**

```bash
git add src/config/shell.ts src/config/shell.test.ts app/layout.tsx app/globals.css app/page.tsx
git commit -m "feat: set the dark English DeshiMock shell"
```

---

### Task 10: Paste size and table count block Generate

**Files:**
- Create: `src/schema/validate-paste.ts`
- Test: `src/schema/validate-paste.test.ts`

**Interfaces:**
- Consumes: `limits.maxSchemaBytes`, `limits.maxTables`, `copy.pasteTooLarge`, `copy.tooManyTables`
- Produces: `validatePaste(source: string): { ok: true } | { ok: false; message: string }`

Count a table when the text matches `/create\s+table\s+/i` or `/^\s*model\s+\w+/im`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { validatePaste } from "./validate-paste";

it("rejects a paste over 100 KB and keeps the reason", () => {
  const result = validatePaste("a".repeat(limits.maxSchemaBytes + 1));
  expect(result).toEqual({ ok: false, message: copy.pasteTooLarge });
});

it("rejects a ninth CREATE TABLE", () => {
  const sql = Array.from({ length: 9 }, (_, index) => `CREATE TABLE t${index} (id int);`).join("\n");
  expect(validatePaste(sql)).toEqual({ ok: false, message: copy.tooManyTables });
});

it("accepts one table under the byte cap", () => {
  expect(validatePaste("CREATE TABLE employees (id int);")).toEqual({ ok: true });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/schema/validate-paste.test.ts`

Expected: FAIL with `validatePaste` not defined.

- [ ] **Step 3: Write minimal implementation**

Byte length is `Buffer.byteLength(source, "utf8")`. Table count is the sum of the two match counts. Return `{ ok: true }` only when both caps hold.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/validate-paste.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/validate-paste.ts src/schema/validate-paste.test.ts
git commit -m "feat: reject oversized schemas before a model call"
```

---

### Task 11: Row count is a whole number from 1 to 100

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

it("rejects blank, zero, fractions, and values above 100", () => {
  for (const value of [Number.NaN, 0, -1, 1.5, 101]) {
    expect(validateRows(value)).toEqual({ ok: false, message: copy.badRowCount });
  }
});

it("accepts 20 and 100", () => {
  expect(validateRows(20)).toEqual({ ok: true, rows: 20 });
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

---

### Task 12: CREATE TABLE becomes compact IR

**Files:**
- Create: `src/schema/ir.ts`
- Create: `src/schema/parse-sql.ts`
- Test: `src/schema/parse-sql.test.ts`

**Interfaces:**
- Consumes: `ColumnIr`, `TableIr`, `SchemaIr` from the file map. Put those types in `src/schema/ir.ts`.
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

Match each `CREATE TABLE name ( ... )`. Split columns on commas that are not inside parentheses. Map `INTEGER`/`INT` to `int`, `TEXT`/`VARCHAR` to `text`. `nullable` is false when the column contains `NOT NULL` or `PRIMARY KEY`. `primaryKey` is true when the column contains `PRIMARY KEY`. `references` is null in this task.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/parse-sql.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/ir.ts src/schema/parse-sql.ts src/schema/parse-sql.test.ts
git commit -m "feat: parse a CREATE TABLE into compact IR"
```

---

### Task 13: Foreign keys stay on the column IR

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
  const payroll = ir.tables[1]!;
  expect(payroll.columns[1]).toMatchObject({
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

---

### Task 14: A Prisma model becomes the same IR

**Files:**
- Create: `src/schema/parse-prisma.ts`
- Create: `src/schema/parse.ts`
- Test: `src/schema/parse-prisma.test.ts`

**Interfaces:**
- Consumes: `SchemaIr`
- Produces: `parsePrisma(source: string): SchemaIr`, `parseSchema(source: string): SchemaIr` which uses `parsePrisma` when the text contains a line matching `/^\s*model\s+/m`, otherwise `parseSql`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { parsePrisma } from "./parse-prisma";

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
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/schema/parse-prisma.test.ts`

Expected: FAIL with `parsePrisma` not defined.

- [ ] **Step 3: Write minimal implementation**

Parse each `model Name { ... }`. A field ending in `?` is nullable. `@id` sets `primaryKey` and `nullable: false`. Map `Int` to `int`, `String` to `text`. A field line that contains `@relation(fields:` does not become its own column; it sets `references` on the field named inside `fields: [name]`. `parseSchema` switches on the model regex.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/schema/parse-prisma.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/schema/parse-prisma.ts src/schema/parse.ts src/schema/parse-prisma.test.ts
git commit -m "feat: parse a Prisma model into the same IR"
```

---

### Task 15: Bangladesh phone, NID, and district checks

**Files:**
- Create: `src/locale/districts.ts`
- Create: `src/locale/bd.ts`
- Test: `src/locale/bd.test.ts`

**Interfaces:**
- Consumes: `Row`
- Produces: `DISTRICTS: readonly string[]` length 64, including `Dhaka`, `Sylhet`, `Chattogram`. `isBdMobile(value: string): boolean`. `isNid(value: string): boolean`. `repairRow(column: string, value: Cell, nullable: boolean): Cell`.

`isBdMobile` accepts `01712345678`, `01812345678`, `01912345678`, and `+8801712345678`. It rejects `+1 202 555 0147` and `01612345678`.

`isNid` accepts digit strings of length 10, 13, or 17 only.

`repairRow` leaves a valid mobile, a valid NID, and a district that is in `DISTRICTS`. It replaces an invalid mobile with `01712345678`, an invalid NID with `1234567890`, and an unknown district with `Dhaka`. A null stays null only when `nullable` is true. A null on a required column becomes `Fatema Akter` when the column name includes `name`, otherwise `Dhaka`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { DISTRICTS, isBdMobile, isNid, repairRow } from "./bd";

it("accepts local mobiles and rejects a US number", () => {
  expect(isBdMobile("01712345678")).toBe(true);
  expect(isBdMobile("+8801812345678")).toBe(true);
  expect(isBdMobile("+1 202 555 0147")).toBe(false);
  expect(isNid("1234567890")).toBe(true);
  expect(isNid("12345")).toBe(false);
  expect(DISTRICTS).toHaveLength(64);
  expect(DISTRICTS).toContain("Sylhet");
  expect(repairRow("district", "Springfield", false)).toBe("Dhaka");
  expect(repairRow("notes", null, true)).toBeNull();
  expect(repairRow("name", null, false)).toBe("Fatema Akter");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/locale/bd.test.ts`

Expected: FAIL with `isBdMobile` not defined.

- [ ] **Step 3: Write minimal implementation**

`districts.ts` exports the 64 official names from the Bangladesh government list (Dhaka, Faridpur, Gazipur, Gopalganj, Kishoreganj, Madaripur, Manikganj, Munshiganj, Narayanganj, Narsingdi, Rajbari, Shariatpur, Tangail, Bandarban, Brahmanbaria, Chandpur, Chattogram, Cumilla, Cox's Bazar, Feni, Khagrachhari, Lakshmipur, Noakhali, Rangamati, Bagerhat, Chuadanga, Jashore, Jhenaidah, Khulna, Kushtia, Magura, Meherpur, Narail, Satkhira, Jamalpur, Mymensingh, Netrokona, Sherpur, Bogura, Joypurhat, Naogaon, Natore, Chapainawabganj, Pabna, Rajshahi, Sirajganj, Dinajpur, Gaibandha, Kurigram, Lalmonirhat, Nilphamari, Panchagarh, Rangpur, Thakurgaon, Habiganj, Moulvibazar, Sunamganj, Sylhet, Barguna, Barishal, Bhola, Jhalokati, Patuakhali, Pirojpur). `bd.ts` re-exports `DISTRICTS` and implements the three functions. Mobile regex: `/^(?:\+8801|01)[789]\d{8}$/`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/locale/bd.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/locale/districts.ts src/locale/bd.ts src/locale/bd.test.ts
git commit -m "feat: check Bangladesh phone, NID, and district values"
```

---

### Task 16: Child foreign keys are copied from parent keys

**Files:**
- Create: `src/relations/keys.ts`
- Test: `src/relations/keys.test.ts`

**Interfaces:**
- Consumes: `SchemaIr`, `RowSet`
- Produces: `orderTables(ir: SchemaIr): string[]`, `assignKeys(ir: SchemaIr, rows: RowSet): RowSet`

`orderTables` lists a table after every table it references. `assignKeys` writes sequential integer primary keys starting at 1 per table, then sets each foreign key to a parent primary key from the same `RowSet`. It throws if a child row would point at a missing parent.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import { assignKeys, orderTables } from "./keys";

const ir = parseSql(`
  CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE payroll_items (
    id INTEGER PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id)
  );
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

Topological sort on `references`. Then, for each table in that order, assign `column = index + 1` on the primary key. For each foreign key, set the cell to `rows[references.table][index % parentLength][references.column]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/relations/keys.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/relations/keys.ts src/relations/keys.test.ts
git commit -m "feat: copy foreign keys from generated parent rows"
```

---

### Task 17: SQL, JSON, and quoted CSV come from the rows

**Files:**
- Create: `src/export/format.ts`
- Test: `src/export/format.test.ts`

**Interfaces:**
- Consumes: `SchemaIr`, `RowSet`
- Produces: `toSqlInserts(ir: SchemaIr, rows: RowSet): string`, `toJsonExport(rows: RowSet): string`, `toCsvByTable(rows: RowSet): Record<string, string>`, `downloadName(table: string, ext: "sql" | "json" | "csv"): string`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import { downloadName, toCsvByTable, toJsonExport, toSqlInserts } from "./format";

it("quotes a comma and names the file from the table", () => {
  const ir = parseSql("CREATE TABLE employees (id INTEGER PRIMARY KEY, notes TEXT);");
  const rows = { employees: [{ id: 1, notes: "House 12, Road 4, Dhanmondi" }] };
  expect(toSqlInserts(ir, rows)).toContain(
    `INSERT INTO employees (id, notes) VALUES (1, 'House 12, Road 4, Dhanmondi');`,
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

SQL strings escape `'` as `''`. CSV wraps a field in double quotes when it contains a comma, quote, or newline, and doubles inner quotes. JSON is `JSON.stringify(rows)`. `downloadName` lowercases the table, replaces non-alphanumerics with `-`, and prefixes `deshimock-`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/export/format.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/export/format.ts src/export/format.test.ts
git commit -m "feat: format SQL, JSON, and quoted CSV from generated rows"
```

---

### Task 18: Quota uses the Pacific calendar day

**Files:**
- Create: `src/quota/pacific.ts`
- Test: `src/quota/pacific.test.ts`

**Interfaces:**
- Consumes: `limits.runsPerPacificDay`, `copy.quota`
- Produces: `pacificDay(date: Date): string` as `YYYY-MM-DD` in `America/Los_Angeles`. `runsLeft(successfulToday: number): number`.

- [ ] **Step 1: Write the failing test**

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

`2026-10-06T07:00:00.000Z` is 2026-10-06 00:00 in Pacific daylight time (UTC-7). Confirm the zone with `Intl.DateTimeFormat` using `timeZone: "America/Los_Angeles"`. If the assertion hour is wrong for that date, fix the expected UTC instant in the test so it still sits on each side of Pacific midnight. Do not hardcode a fixed offset.

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/quota/pacific.test.ts`

Expected: FAIL with `pacificDay` not defined.

- [ ] **Step 3: Write minimal implementation**

Format the date with `en-CA` and `timeZone: "America/Los_Angeles"`. `runsLeft` is `Math.max(0, limits.runsPerPacificDay - successfulToday)`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/quota/pacific.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/quota/pacific.ts src/quota/pacific.test.ts
git commit -m "feat: count daily runs on the Pacific calendar"
```

---

### Task 19: One generation in flight per user

**Files:**
- Create: `src/quota/inflight.ts`
- Test: `src/quota/inflight.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `createInflight(): { tryStart(userId: string): boolean; finish(userId: string): void }`

- [ ] **Step 1: Write the failing test**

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

Run: `pnpm test -- src/quota/inflight.test.ts`

Expected: FAIL with `createInflight` not defined.

- [ ] **Step 3: Write minimal implementation**

Hold a `Set<string>`. `tryStart` returns false when the id is present, otherwise adds it and returns true. `finish` deletes the id.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/quota/inflight.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/quota/inflight.ts src/quota/inflight.test.ts
git commit -m "feat: allow one in-flight generation per user"
```

---

### Task 20: Model text is accepted only as exact JSON

**Files:**
- Create: `src/gemini/accept.ts`
- Test: `src/gemini/accept.test.ts`

**Interfaces:**
- Consumes: `Row`
- Produces: `acceptModelJson(text: string): { table: string; rows: Row[] }` throws `Error` with message `invalid model json` when the text has a fence, a thought marker, or trailing characters.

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

`JSON.parse` the trimmed text. Require `table` to be a string and `rows` to be an array. `JSON.stringify` the parsed value and require it to equal the trimmed input, so extra text and fences fail.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/gemini/accept.test.ts`

Expected: PASS. If key order makes `JSON.stringify` differ from the input, compare with a reviver-free parse and reject when `text.trim()` includes a fence or fails `JSON.parse`, and reject when `text.trim().length` is greater than the slice that parsed. The fence and trailing cases must still throw.

- [ ] **Step 5: Commit**

```bash
git add src/gemini/accept.ts src/gemini/accept.test.ts
git commit -m "feat: accept only an exact JSON model response"
```

---

### Task 21: A run sends IR per table and writes keys in code

**Files:**
- Create: `src/generate/run.ts`
- Test: `src/generate/run.test.ts`

**Interfaces:**
- Consumes: `parseSchema`, `validatePaste`, `validateRows`, `assignKeys`, `repairRow`, `acceptModelJson`, `toSqlInserts`, `toJsonExport`, `toCsvByTable`, `limits`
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

`validatePaste` then `validateRows`. `parseSchema`. Build parent-key lists from `assignKeys` on empty placeholder rows of length `rowsPerTable` so children receive the ids this run will use. `Promise.all` over `orderTables`, each `callModel` receiving that table's IR only (`JSON.stringify` of one `TableIr` plus `rows` and `parentKeys`). `acceptModelJson` each body. Run `repairRow` per column. `assignKeys` on the combined `RowSet`. Return exports from the repaired rows.

Do not import `@google/genai` in this file.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/generate/run.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/generate/run.ts src/generate/run.test.ts
git commit -m "feat: generate each table from IR and repair keys locally"
```

---

### Task 22: Gemini client uses the shared limits and retries once

**Files:**
- Create: `src/gemini/client.ts`
- Test: `src/gemini/client.test.ts`

**Interfaces:**
- Consumes: `limits`, `acceptModelJson`
- Produces: `generateTable(input: { apiKey: string; irJson: string; fetchImpl: typeof fetch }): Promise<string>`

Before editing the SDK call, query Context7 library `/websites/ai_google_dev_gemini-api` for `generateContent` JSON schema and thinking level. The HTTP test below does not import the SDK. The production function may call `fetch` against `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent` with header `x-goog-api-key`. Body includes `generationConfig.responseMimeType` `application/json`, `temperature` 0, `maxOutputTokens` 8192, and thinking config at `minimal` with thoughts excluded. Abort via `AbortSignal.timeout(limits.geminiAbortMs)`.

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
        {
          content: {
            parts: [{ text: '{"table":"employees","rows":[]}' }],
          },
        },
      ],
    });
  };
  const text = await generateTable({
    apiKey: "server-gemini",
    irJson: '{"table":"employees"}',
    fetchImpl,
  });
  expect(text).toBe('{"table":"employees","rows":[]}');
  expect(attempts).toHaveLength(2);
  const body = JSON.parse(String(attempts[0]!.body));
  expect(body.generationConfig.maxOutputTokens).toBe(limits.maxOutputTokens);
  expect(body.generationConfig.temperature).toBe(0);
  expect(JSON.stringify(body)).not.toContain("CREATE TABLE");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/gemini/client.test.ts`

Expected: FAIL with `generateTable` not defined.

- [ ] **Step 3: Write minimal implementation**

POST the IR as `contents`. On 429 or 503, wait `Retry-After` seconds when present (treat `0` as no wait) and try once more. Read non-thought `parts[].text`. Pass that text through `acceptModelJson` and return the original text only when accept succeeds. A second failure throws `Error` `model request failed`. Do not log `apiKey`, `irJson`, or the response body.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/gemini/client.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/gemini/client.ts src/gemini/client.test.ts
git commit -m "feat: call Gemini once per table with a single retry"
```

---

### Task 23: Unsigned users are sent to login

**Files:**
- Create: `src/auth/gate.ts`
- Test: `src/auth/gate.test.ts`
- Create: `proxy.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `gateDecision(input: { pathname: string; hasSession: boolean }): { type: "next" } | { type: "redirect"; pathname: "/login" | "/" }`

Public paths are `/login` and `/signup`. A signed-in user on those paths redirects to `/`. An unsigned user on any other path redirects to `/login`. API paths return `{ type: "next" }` so the route handler can answer `401` JSON. `proxy.ts` calls this function. Read `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`. Matcher excludes `_next/static`, `_next/image`, and paths with a file extension.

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

Implement the decision table above. `proxy.ts` reads the Supabase session with `@supabase/ssr` `createServerClient` using `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` only. Redirect with `NextResponse.redirect`. On `{ type: "next" }`, return `NextResponse.next()` with the cookie updates the SSR client requires.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/auth/gate.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/auth/gate.ts src/auth/gate.test.ts proxy.ts
git commit -m "feat: gate signed-in routes in proxy"
```

---

### Task 24: History schema is owner-only and is not executed here

**Files:**
- Create: `supabase/migrations/0001_deshimock.sql`
- Test: `src/auth/migration.test.ts`

**Interfaces:**
- Consumes: the table shapes in `docs/PRD.md` section 7
- Produces: a migration file. This task does not connect to Postgres and does not run the SQL.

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
  expect(sql).toContain("auth.uid() = id");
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

Add a `security definer` function `handle_new_user` that inserts `new.id, new.email` into `public.users`, and an `AFTER INSERT` trigger on `auth.users`. Set `search_path` to empty inside the function. Do not add an update or delete policy. Do not call `execute_sql`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/auth/migration.test.ts`

Expected: PASS

Applying the file to the live Supabase project is a separate operator step with `apply_migration` after the user signs in to the Supabase MCP. Do not run this SQL against a database in the test.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/0001_deshimock.sql src/auth/migration.test.ts
git commit -m "feat: add owner-only schema and history tables"
```

---

### Task 25: Empty workbench blocks Generate until there is text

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

shadcn: if `components.json` is missing, run `pnpm dlx shadcn@latest init` for the existing Tailwind 4 App Router project, then put the Task 9 token values back into `app/globals.css`. Add `button`, `label`, `textarea`, `input`, and `card` with the shadcn MCP (`search_items_in_registries`, then `get_add_command_for_items`) before the product components import them. Pages do not import `components/ui`.

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { workbenchState } from "./workbench-state";

it("disables Generate on an empty schema and hides downloads", () => {
  expect(workbenchState({ schema: "  ", rows: 20, phase: "idle" })).toEqual({
    generateDisabled: true,
    message: null,
    showDownloads: false,
  });
  expect(workbenchState({ schema: "", rows: 20, phase: "idle" }).generateDisabled).toBe(true);
  expect(copy.emptyPreview).toBe("Generated tables show up here.");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/workbench-state.test.ts`

Expected: FAIL with `workbenchState` not defined.

- [ ] **Step 3: Write minimal implementation**

`generateDisabled` is true when `schema.trim()` is empty, `validateRows` fails, `validatePaste` fails, or `phase` is `running`. `message` is the validation message when present. `showDownloads` is true only when `phase` is `ready`.

`app/page.tsx` imports `AppHeader`, `SchemaForm`, and `PreviewPanel` only. `AppHeader` shows `copy.productName`, `copy.quota(20)`, `copy.quotaReset`, and `copy.signOut`. `SchemaForm` is a client component with label `Schema`, `copy.schemaHelper`, a textarea, label `Rows per table`, default `20`, and a Generate button that uses `workbenchState`. `PreviewPanel` shows `copy.emptyPreview` when there are no tables. Desktop layout is two columns at `1280px`. At `390px` the column stacks and Generate stays in document order.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/workbench-state.test.ts`

Expected: PASS

Then open `/` in the browser after signing in is possible. Until Task 23 has a real session, confirm the empty state on the component render used by the page: helper text, disabled Generate, empty preview sentence.

- [ ] **Step 5: Commit**

```bash
git add src/ui/workbench-state.ts src/ui/workbench-state.test.ts components/app-header.tsx components/schema-form.tsx components/preview-panel.tsx app/page.tsx app/globals.css components.json components/ui
git commit -m "feat: show an empty workbench with Generate disabled"
```

---

### Task 26: Validation messages stay on the field

**Files:**
- Modify: `src/ui/workbench-state.ts`
- Modify: `src/ui/workbench-state.test.ts`
- Modify: `components/schema-form.tsx`

**Interfaces:**
- Consumes: `validatePaste`, `validateRows`, `copy`
- Produces: `workbenchState` `message` is `copy.pasteTooLarge`, `copy.tooManyTables`, or `copy.badRowCount`, and `generateDisabled` is true. Schema text is unchanged by the state function.

- [ ] **Step 1: Write the failing test**

```ts
import { limits } from "../config/limits";

it("reports a ninth table and a bad row count without clearing the schema", () => {
  const schema = Array.from({ length: 9 }, (_, index) => `CREATE TABLE t${index} (id int);`).join("\n");
  const state = workbenchState({ schema, rows: 0, phase: "idle" });
  expect(state.generateDisabled).toBe(true);
  expect(state.message).toBe(copy.tooManyTables);
  expect(workbenchState({ schema: "CREATE TABLE employees (id int);", rows: 0, phase: "idle" }).message).toBe(
    copy.badRowCount,
  );
  expect(
    workbenchState({ schema: "a".repeat(limits.maxSchemaBytes + 1), rows: 20, phase: "idle" }).message,
  ).toBe(copy.pasteTooLarge);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/workbench-state.test.ts`

Expected: FAIL because `message` is null.

- [ ] **Step 3: Write minimal implementation**

Set `message` from the first failing check: paste bytes, table count, then row count. `SchemaForm` renders `message` on the related field with `role="alert"`. The textarea value stays the user's text.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/workbench-state.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/workbench-state.ts src/ui/workbench-state.test.ts components/schema-form.tsx
git commit -m "feat: show schema and row-count errors on the field"
```

---

### Task 27: Progress names the step and blocks a second run

**Files:**
- Create: `src/ui/progress.ts`
- Test: `src/ui/progress.test.ts`
- Modify: `components/schema-form.tsx`
- Modify: `components/preview-panel.tsx`

**Interfaces:**
- Consumes: `copy.generating`
- Produces: `progressLabel(step: { kind: "reading" } | { kind: "table"; table: string }): string`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";
import { progressLabel } from "./progress";

it("names reading and then the real table", () => {
  expect(progressLabel({ kind: "reading" })).toBe("Reading schema");
  expect(progressLabel({ kind: "table", table: "departments" })).toBe("Generating departments");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/progress.test.ts`

Expected: FAIL with `progressLabel` not defined.

- [ ] **Step 3: Write minimal implementation**

Return those two strings. `SchemaForm` sets the button label to `copy.generating` and `aria-busy="true"` while `phase` is `running`, and ignores a second submit. `PreviewPanel` shows a skeleton and the progress label inside `aria-live="polite"`. Skeleton animation is disabled under `prefers-reduced-motion: reduce`. Add the shadcn `skeleton` primitive before using it.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/progress.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/progress.ts src/ui/progress.test.ts components/schema-form.tsx components/preview-panel.tsx components/ui/skeleton.tsx
git commit -m "feat: announce the in-flight table and block a second generate"
```

---

### Task 28: Preview tabs list parents first

**Files:**
- Create: `src/ui/preview.ts`
- Test: `src/ui/preview.test.ts`
- Modify: `components/preview-panel.tsx`

**Interfaces:**
- Consumes: `orderTables`, `SchemaIr`, `RowSet`
- Produces: `previewTabs(ir: SchemaIr, rows: RowSet): { table: string; rows: Row[] }[]`

- [ ] **Step 1: Write the failing test**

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

Run: `pnpm test -- src/ui/preview.test.ts`

Expected: FAIL with `previewTabs` not defined.

- [ ] **Step 3: Write minimal implementation**

Map `orderTables(ir)` to `{ table, rows: rows[table] ?? [] }`. `PreviewPanel` renders one tab per entry. The long name cell truncates visually and keeps the full string in the cell `title`. Add shadcn `tabs` before using them. On `phase === "ready"`, focus the preview heading. Status text includes `copy.ready`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/preview.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/preview.ts src/ui/preview.test.ts components/preview-panel.tsx components/ui/tabs.tsx
git commit -m "feat: preview parent tables before child tables"
```

---

### Task 29: Downloads use the export module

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

```ts
import { expect, it } from "vitest";
import { downloadPlan } from "./downloads";

it("downloads one CSV for one table and a zip name for two", () => {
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

Add `src/export/zip.test.ts`:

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

Add dependency `fflate`. `zipCsvs` uses `zipSync` and `strToU8`. `sql` and `json` use `downloadName` of the first table, or `deshimock-tables.sql` / `.json` when there are two or more tables. One table uses `kind: "file"`. Two or more use `kind: "zip"` and `deshimock-tables.zip`. `DownloadBar` is a client component that builds the files from the `generateRun` result already in memory. A failed `phase` renders no `DownloadBar`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/downloads.test.ts src/export/zip.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/downloads.ts src/ui/downloads.test.ts src/export/zip.ts src/export/zip.test.ts components/download-bar.tsx components/preview-panel.tsx package.json pnpm-lock.yaml
git commit -m "feat: download SQL, JSON, and per-table CSV"
```

---

### Task 30: Auth screens submit from the keyboard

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

Implement `authFieldError` with `copy.emailRequired` and `copy.passwordRequired`. `AuthForm` is a client component. It renders one card, email, password, the field errors with `role="alert"`, and a submit button. Enter submits the form. The `h1` is `copy.signInTitle` or `copy.signUpTitle`. Login links to `/signup`. Signup links to `/login`. Pages import `AuthForm` only. Submit calls the Supabase browser client (`@supabase/ssr`) `signInWithPassword` or `signUp`. The browser client uses the publishable key from `NEXT_PUBLIC_` names only. Do not log the password. Reuse `card`, `label`, `input`, and `button` from Task 25.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/auth-state.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/auth-state.ts src/ui/auth-state.test.ts components/auth-form.tsx app/login/page.tsx app/signup/page.tsx
git commit -m "feat: add email and password auth screens"
```

---

### Task 31: History reopens exports without Gemini

**Files:**
- Create: `src/ui/history.ts`
- Test: `src/ui/history.test.ts`
- Create: `components/history-table.tsx`
- Create: `components/run-view.tsx`
- Create: `app/history/page.tsx`
- Create: `app/history/[id]/page.tsx`
- Create: `app/api/history/route.ts`
- Create: `app/api/history/[id]/route.ts`

**Interfaces:**
- Consumes: `copy.savedRun`, `RowSet`
- Produces: `historyBanner(): string`, `sortHistory<T extends { createdAt: string }>(rows: T[]): T[]`

`GET /api/history` returns the session user's rows, newest first: `id`, `schemaName`, `rowsPerTable`, `createdAt`. `GET /api/history/[id]` returns the stored `sql`, `json`, `csv`, and `rowsPerTable` for `auth.uid()`. Neither route file imports `src/gemini/client.ts`. `POST` is Task 33.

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
  const detail = readFileSync("app/api/history/[id]/route.ts", "utf8");
  const list = readFileSync("app/api/history/route.ts", "utf8");
  expect(detail).not.toContain("gemini");
  expect(detail).not.toContain("generateTable");
  expect(list).not.toContain("gemini");
  expect(list).not.toContain("generateTable");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: FAIL because the module and route do not exist.

- [ ] **Step 3: Write minimal implementation**

`sortHistory` sorts by `createdAt` descending. `historyBanner` returns `copy.savedRun`. `GET /api/history` selects the session user's rows and returns them through `sortHistory`. `GET /api/history/[id]` selects `sql_export`, `json_export`, `csv_export`, and `rows_per_table` where `id` matches and `user_id` is the session user. Parse `csv_export` with `JSON.parse`. Rebuild preview rows from `json_export`. `app/history/page.tsx` imports `HistoryTable` only. Columns: schema name, rows per table, time, and an Open link to `/history/[id]`. The `h1` is `copy.historyTitle`. `app/history/[id]/page.tsx` imports `RunView` only. `RunView` composes `PreviewPanel` and `DownloadBar` and shows the banner. Generate is absent on that page. Add shadcn `table` before `HistoryTable` uses it. `params` is a Promise: `const { id } = await params`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/history.ts src/ui/history.test.ts components/history-table.tsx components/run-view.tsx app/history/page.tsx app/history/[id]/page.tsx app/api/history/route.ts app/api/history/[id]/route.ts components/ui/table.tsx
git commit -m "feat: reopen a saved run without calling Gemini"
```

---

### Task 32: POST /api/generate enforces the same caps

**Files:**
- Create: `app/api/generate/route.ts`
- Test: `src/generate/route-policy.test.ts`
- Modify: `components/app-header.tsx`
- Modify: `components/schema-form.tsx`

**Interfaces:**
- Consumes: `readServerEnv`, `generateRun`, `generateTable`, `createInflight`, `runsLeft`, `redact`, `copy`
- Produces: `POST` returning `Response.json`. Status `401` when there is no session. Status `429` when `runsLeft` is `0` or `tryStart` is false, with body `{ message: copy.oneRun }` or `{ message: copy.quota(0) }`. Status `400` with the `validatePaste` or `validateRows` message. Status `200` with `{ rows, sql, json, csv, runsLeft }`.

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

`POST` reads JSON `{ source: string; rowsPerTable: number }`. Session user required. Count successful `generation_history` rows for that user whose `created_at` falls on `pacificDay(new Date())`. If `runsLeft` is 0, return `429` with `{ message: copy.quota(0) }`. If `inflight.tryStart(userId)` is false, return `429` with `{ message: copy.oneRun }`. Call `generateRun` with `callModel` bound to `generateTable` and `readServerEnv(process.env).GEMINI_API_KEY`. `finish` the in-flight gate in `finally`. Return `{ rows, sql, json, csv, runsLeft }`. `AppHeader` shows `copy.quota(runsLeft)` and `copy.quotaReset`. Do not insert `user_schemas` or `generation_history` here. The user names the schema after the rows are on screen (Task 33). `SchemaForm` POSTs `{ source, rowsPerTable }` and sets `phase` from the response. Catch errors, `redact` anything written to the server log, and return `copy.runFailure` with status `502`. Do not return the prompt or the raw model body.

Read `node_modules/next/dist/docs/01-app/02-guides/backend-for-frontend.md` or the route-handler guide in that docs tree before exporting `POST`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/generate/route-policy.test.ts && pnpm test`

Expected: PASS, including the earlier unit tests.

- [ ] **Step 5: Commit**

```bash
git add app/api/generate/route.ts src/generate/route-policy.test.ts components/app-header.tsx components/schema-form.tsx
git commit -m "feat: enforce session, quota, and IR-only generation on POST"
```

---

### Task 33: Save a named schema and run it again

**Files:**
- Create: `src/ui/saved-schemas.ts`
- Test: `src/ui/saved-schemas.test.ts`
- Modify: `app/api/history/route.ts`
- Modify: `app/api/history/[id]/route.ts`
- Modify: `components/schema-form.tsx`
- Modify: `components/run-view.tsx`
- Modify: `src/generate/route-policy.test.ts`

**Interfaces:**
- Consumes: `copy.schemaNameLabel`, `copy.saveSchema`, `copy.storage`, `copy.runAgain`, `copy.savedRun`
- Produces: `defaultSchemaName(tableNames: string[]): string` and `savedSchemaOptions(rows: { id: string; schemaName: string; createdAt: string }[]): { id: string; schemaName: string }[]`

`defaultSchemaName` returns the first table name, or `Schema` when the list is empty. `savedSchemaOptions` is newest first.

`POST /api/history` inserts `user_schemas` and `generation_history` and returns `{ id: string }`. It does not call Gemini. `GET /api/history/[id]` also returns `source` and `rowsPerTable` so Run again can call `POST /api/generate`. That call counts against the daily 20.

- [ ] **Step 1: Write the failing test**

```ts
import { readFileSync } from "node:fs";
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
  const save = readFileSync("app/api/history/route.ts", "utf8");
  expect(save).toContain("POST");
  expect(save).not.toContain("gemini");
  expect(save).not.toContain("generateTable");
  expect(save).not.toContain("execute_sql");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/saved-schemas.test.ts`

Expected: FAIL with `defaultSchemaName` not defined.

- [ ] **Step 3: Write minimal implementation**

Implement the two functions. `POST /api/history` reads `{ schemaName: string; source: string; rowsPerTable: number; sql: string; json: string; csv: Record<string, string> }`. Require a session. Insert `user_schemas` (`schema_name`, `raw_sql`) then `generation_history` (`user_schema_id`, `rows_per_table`, `sql_export`, `json_export`, `csv_export` as `JSON.stringify(csv)`). Return the history id. RLS has no update policy. Save is an insert.

After a successful generate, `SchemaForm` shows a name field labeled `copy.schemaNameLabel`, defaulted with `defaultSchemaName`, the sentence `copy.storage`, and a `copy.saveSchema` button. That button POSTs `/api/history`. `SchemaForm` loads `GET /api/history` and renders a select of `savedSchemaOptions` above the textarea. Choosing one loads that history row's `source` into the textarea.

`RunView` renders a `copy.runAgain` button. The click POSTs `/api/generate` with the stored source and row count, then POSTs `/api/history` with `defaultSchemaName` and the new exports, then navigates to `/history/` plus the new id. The original history row still shows `copy.savedRun`.

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm test -- src/ui/saved-schemas.test.ts && pnpm test`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/saved-schemas.ts src/ui/saved-schemas.test.ts app/api/history/route.ts app/api/history/[id]/route.ts components/schema-form.tsx components/run-view.tsx src/generate/route-policy.test.ts
git commit -m "feat: save a named schema and run it again"
```

---

## Self-review

| Spec | Task |
| --- | --- |
| FR-01 paste SQL and Prisma | 12, 13, 14, 25 |
| FR-02 Gemini parse of meaning | 20, 21, 22, 32. Local IR is built first. The model fills cell values from that IR. |
| FR-03 Bangladesh data | 15, 21 |
| FR-04 real foreign keys | 13, 16, 21 |
| FR-05 sql, json, csv, zip | 17, 29 |
| FR-06 email/password and history | 23, 24, 30, 31, 33 |
| Section 8 caps | 3, 10, 11, 18, 19, 22, 32 |
| Secrets stay server-side | 1, 2, 6, 7, 8 |
| UI build order in `docs/ui.md` | 1–9 shell and config, 10–24 domain, 25 empty, 26 validation, 27 progress, 28 preview, 29 downloads, 30 auth, 31 history, 32 limits, 33 save and Run again |
| Never execute pasted SQL | 24 test does not connect. Route policy forbids `execute_sql`. |
| WCAG contrast pairs | 5 |
| Re-download does not call Gemini | 31, 33 |
| Name after a successful run | 33. Task 32 does not insert history. |

Placeholder scan: task steps name the functions, the assertions, and the commands. Task 29 adds `fflate` and `src/export/zip.ts` in that commit.

Type check: `SchemaIr`, `RowSet`, `validatePaste`, `validateRows`, `assignKeys`, `orderTables`, `generateRun`, `generateTable`, `readServerEnv`, `limits`, `copy`, `defaultSchemaName`, and `savedSchemaOptions` use the same names from the task that introduces them.
