# Cache Components SSG + PPR Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prerender a static shell on every UI route, stream session-backed holes, keep `/api/*` dynamic, and expire user caches immediately after writes.

**Architecture:** Enable Next.js 16 `cacheComponents`. Session reads use `'use cache: private'`. User-keyed loaders use `'use cache'` plus `cacheTag` / `cacheLife`. Product components wrap those awaits in `<Suspense>`. Route handlers call `revalidateTag(tag, { expire: 0 })` and `revalidatePath`. Pages stay one-import shells.

**Tech Stack:** Next.js 16.3 App Router (`cacheComponents`), `next/cache` (`cacheLife`, `cacheTag`, `revalidateTag`, `revalidatePath`), React `<Suspense>`, Vitest 5, existing Supabase SSR helpers.

## Global Constraints

- Follow [2026-10-06-cache-components-design.md](../specs/2026-10-06-cache-components-design.md).
- Pages import `components/*`. No control markup in `app/**/page.tsx`.
- `use client` only in `SchemaForm`, `PreviewPanel`, `DownloadBar`, `AuthForm`, `AppHeader`, and `app/error.tsx`.
- Auth redirects stay in `proxy.ts`. Do not add `middleware.ts`.
- Behavior changes start with one failing Vitest beside the module.
- Never execute pasted SQL. Do not cache Gemini or `POST /api/generate`.
- `updateTag` is Server Actions only; mutations are route handlers → `revalidateTag(tag, { expire: 0 })`.
- Cache tags are plain text: user ids only, never email.
- Stay on the current branch.

---

## File structure

| File | Responsibility |
| --- | --- |
| `src/ui/cache-tags.ts` | Tag strings and mutation revalidate target lists |
| `src/ui/cache-tags.test.ts` | Tag and target assertions |
| `next.config.ts` | `cacheComponents: true` |
| `src/ui/history.ts` | Private session + cached list/run loaders; purge and `new Date()` outside cache |
| `src/ui/profile.ts` | Cached profile-by-user-id |
| `src/ui/account.ts` | After name/delete, return `userId` so handlers can revalidate |
| `app/api/history/route.ts` | Revalidate history tags/paths after save |
| `app/api/history/[id]/route.ts` | Revalidate after delete |
| `app/api/account/route.ts` | Revalidate profile (and history on delete) |
| `components/history-table.tsx` | Static chrome + Suspense around list |
| `components/run-view.tsx` | Accept `params` promise; await id inside Suspense |
| `app/history/[id]/page.tsx` | Pass `params` through; do not await |
| `components/profile-panel.tsx` | Static chrome + Suspense around fields |
| `components/settings-panel.tsx` | Drop `cookies()`; Suspense around profile; appearance from client |
| `components/settings-form.tsx` | Appearance from `useAppearance` when not passed |

---

### Task 1: Cache tag helpers

**Files:**
- Create: `src/ui/cache-tags.ts`
- Test: `src/ui/cache-tags.test.ts`

**Interfaces:**
- Consumes: nothing
- Produces: `historyCacheTag(userId: string): string`, `historyRunCacheTag(id: string): string`, `profileCacheTag(userId: string): string`, `historyWriteTargets(userId: string, runId?: string): { tags: string[]; paths: string[] }`, `profileWriteTargets(userId: string): { tags: string[]; paths: string[] }`, `accountDeleteTargets(userId: string): { tags: string[]; paths: string[] }`

- [ ] **Step 1: Write the failing test**

```ts
import { expect, it } from "vitest";

import {
  accountDeleteTargets,
  historyCacheTag,
  historyRunCacheTag,
  historyWriteTargets,
  profileCacheTag,
  profileWriteTargets,
} from "./cache-tags";

it("names user-scoped tags and lists write revalidation targets", () => {
  expect(historyCacheTag("u1")).toBe("history:u1");
  expect(historyRunCacheTag("r1")).toBe("history-run:r1");
  expect(profileCacheTag("u1")).toBe("profile:u1");
  expect(historyWriteTargets("u1")).toEqual({
    tags: ["history:u1"],
    paths: ["/history"],
  });
  expect(historyWriteTargets("u1", "r1")).toEqual({
    tags: ["history:u1", "history-run:r1"],
    paths: ["/history", "/history/r1"],
  });
  expect(profileWriteTargets("u1")).toEqual({
    tags: ["profile:u1"],
    paths: ["/profile", "/settings"],
  });
  expect(accountDeleteTargets("u1")).toEqual({
    tags: ["profile:u1", "history:u1"],
    paths: ["/profile", "/settings", "/history"],
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/cache-tags.test.ts`

Expected: FAIL with `cache-tags` / `historyCacheTag is not a function` (or module not found)

- [ ] **Step 3: Write minimal implementation**

```ts
export function historyCacheTag(userId: string): string {
  return `history:${userId}`;
}

export function historyRunCacheTag(id: string): string {
  return `history-run:${id}`;
}

export function profileCacheTag(userId: string): string {
  return `profile:${userId}`;
}

export function historyWriteTargets(
  userId: string,
  runId?: string,
): { tags: string[]; paths: string[] } {
  if (runId === undefined) {
    return { tags: [historyCacheTag(userId)], paths: ["/history"] };
  }
  return {
    tags: [historyCacheTag(userId), historyRunCacheTag(runId)],
    paths: ["/history", `/history/${runId}`],
  };
}

export function profileWriteTargets(userId: string): {
  tags: string[];
  paths: string[];
} {
  return {
    tags: [profileCacheTag(userId)],
    paths: ["/profile", "/settings"],
  };
}

export function accountDeleteTargets(userId: string): {
  tags: string[];
  paths: string[];
} {
  return {
    tags: [profileCacheTag(userId), historyCacheTag(userId)],
    paths: ["/profile", "/settings", "/history"],
  };
}
```

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `pnpm test -- src/ui/cache-tags.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/cache-tags.ts src/ui/cache-tags.test.ts
git commit -m "$(cat <<'EOF'
feat: add cache tags for history and profile

EOF
)"
```

---

### Task 2: Enable Cache Components

**Files:**
- Modify: `next.config.ts`
- Test: extend `src/ui/cache-tags.test.ts` (read config file; config-only change also allowed with skip-test-loop if the file test is added here)

**Interfaces:**
- Consumes: Task 1
- Produces: `cacheComponents: true` in `next.config.ts`

- [ ] **Step 1: Write the failing assertion**

Add to `src/ui/cache-tags.test.ts`:

```ts
import { readFileSync } from "node:fs";

it("opts the app into Cache Components", () => {
  expect(readFileSync("next.config.ts", "utf8")).toContain(
    "cacheComponents: true",
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/cache-tags.test.ts`

Expected: FAIL with string not found

- [ ] **Step 3: Enable the flag**

In `next.config.ts`, add `cacheComponents: true` next to `reactCompiler: true`:

```ts
const nextConfig: NextConfig = {
  cacheComponents: true,
  reactCompiler: true,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(
          process.env.NEXT_PUBLIC_SUPABASE_URL || "https://*.supabase.co",
          { dev: process.env.NODE_ENV === "development" },
        ),
      },
    ];
  },
};
```

Do not set `experimental.ppr`. Do not add `instant = false` on routes.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `pnpm test -- src/ui/cache-tags.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add next.config.ts src/ui/cache-tags.test.ts
git commit -m "$(cat <<'EOF'
feat: enable Next.js Cache Components

EOF
)"
```

---

### Task 3: Cached history loaders

**Files:**
- Modify: `src/ui/history.ts`
- Test: `src/ui/history.test.ts`

**Interfaces:**
- Consumes: `historyCacheTag`, `historyRunCacheTag` from Task 1
- Produces: public `listHistory` / `readHistory` / `saveHistory` / `deleteHistory` unchanged for callers. Internal `listHistoryByUserId(userId: string)` and `readHistoryByUserId(userId: string, id: string)` with `'use cache'`.

- [ ] **Step 1: Write the failing test**

Append to `src/ui/history.test.ts`:

```ts
it("caches history by user id and keeps time outside the cache", () => {
  const source = readFileSync("src/ui/history.ts", "utf8");
  expect(source).toContain("'use cache'");
  expect(source).toContain("historyCacheTag");
  expect(source).toContain("cacheLife(\"minutes\")");
  expect(source).toContain("cacheLife(\"hours\")");
  expect(source).toContain("'use cache: private'");
  const cacheBlock = source.slice(source.indexOf("async function listHistoryByUserId"));
  expect(cacheBlock).not.toContain("new Date()");
  expect(cacheBlock.slice(0, cacheBlock.indexOf("export async function"))).not.toContain(
    "purgeExpiredHistory",
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: FAIL (missing `'use cache'` or helper names)

- [ ] **Step 3: Split session, cache, and time**

In `src/ui/history.ts`:

1. Import `cacheLife`, `cacheTag` from `next/cache` and the tag helpers.
2. Add `signedInUserId` with `'use cache: private'` that uses the existing `supabaseServer()` + `getUser()` and returns `string | null`.
3. Add unexported:

```ts
async function listHistoryByUserId(userId: string): Promise<HistoryListItem[]> {
  "use cache";
  cacheTag(historyCacheTag(userId));
  cacheLife("minutes");
  const admin = createSupabaseAdmin();
  // query generation_history for userId as listHistory does today, map to HistoryListItem
  // do not call purgeExpiredHistory or new Date()
}
```

4. Add unexported `readHistoryByUserId(userId: string, id: string)` with `'use cache'`, `cacheTag(historyCacheTag(userId))`, `cacheTag(historyRunCacheTag(id))`, `cacheLife("hours")`. Return the run or null. No `new Date()` inside.
5. `listHistory`: resolve `userId` via private helper; if null return `{ ok: false }`; `await purgeExpiredHistory(userId)` **before** the cached read; then `keptHistory(await listHistoryByUserId(userId), new Date())`.
6. `readHistory`: same session + purge outside cache; then cached read; then `isHistoryExpired(..., new Date())` on the result.

Keep `saveHistory` / `deleteHistory` uncached (writes).

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: PASS (existing Gemini-absence test still passes)

- [ ] **Step 5: Commit**

```bash
git add src/ui/history.ts src/ui/history.test.ts
git commit -m "$(cat <<'EOF'
feat: cache history reads by user id

EOF
)"
```

---

### Task 4: Revalidate history from route handlers

**Files:**
- Modify: `src/ui/history.ts` (`saveHistory` / `deleteHistory` return type if needed to expose `userId`)
- Modify: `app/api/history/route.ts`
- Modify: `app/api/history/[id]/route.ts`
- Test: `src/ui/history.test.ts`

**Interfaces:**
- Consumes: `historyWriteTargets(userId, runId?)`
- Produces: after successful save/delete, `revalidateTag(tag, { expire: 0 })` for each tag and `revalidatePath(path)` for each path

- [ ] **Step 1: Write the failing test**

```ts
it("expires history caches from the history route handlers", () => {
  const list = readFileSync("app/api/history/route.ts", "utf8");
  const detail = readFileSync("app/api/history/[id]/route.ts", "utf8");
  expect(list).toContain("revalidateTag");
  expect(list).toContain("expire: 0");
  expect(list).toContain("historyWriteTargets");
  expect(detail).toContain("revalidateTag");
  expect(detail).toContain("historyWriteTargets");
  expect(list).not.toContain("updateTag");
  expect(detail).not.toContain("updateTag");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: FAIL (no `revalidateTag`)

- [ ] **Step 3: Wire handlers**

If `saveHistory` does not already return the signed-in `userId`, add `userId: string` to the success object (callers only use `id` today).

`POST` success in `app/api/history/route.ts`:

```ts
import { revalidatePath, revalidateTag } from "next/cache";
import { historyWriteTargets } from "@/src/ui/cache-tags";

// after result.ok
const targets = historyWriteTargets(result.userId);
for (const tag of targets.tags) {
  revalidateTag(tag, { expire: 0 });
}
for (const path of targets.paths) {
  revalidatePath(path);
}
return Response.json({ id: result.id });
```

`DELETE` success in `app/api/history/[id]/route.ts` with `historyWriteTargets(result.userId, id)`.

Do not revalidate from `POST /api/generate`.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/history.ts app/api/history/route.ts app/api/history/[id]/route.ts src/ui/history.test.ts
git commit -m "$(cat <<'EOF'
fix: expire history cache after save and delete

EOF
)"
```

---

### Task 5: History UI static shell

**Files:**
- Modify: `components/history-table.tsx`
- Modify: `components/run-view.tsx`
- Modify: `app/history/[id]/page.tsx`
- Test: `src/ui/history.test.ts`

**Interfaces:**
- Consumes: `listHistory`, `readHistory`
- Produces: pages do not await cookies/params; chrome outside `<Suspense>`

- [ ] **Step 1: Write the failing test**

```ts
it("pushes history params and list reads behind Suspense", () => {
  const page = readFileSync("app/history/[id]/page.tsx", "utf8");
  const table = readFileSync("components/history-table.tsx", "utf8");
  const run = readFileSync("components/run-view.tsx", "utf8");
  expect(page).not.toContain("await params");
  expect(page).toContain("<RunView");
  expect(table).toContain("Suspense");
  expect(run).toContain("Suspense");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: FAIL (`await params` still present and/or no Suspense)

- [ ] **Step 3: Split chrome from data**

`app/history/[id]/page.tsx`:

```tsx
import { RunView } from "@/components/run-view";

export default function HistoryRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <RunView params={params} />;
}
```

In `HistoryTable`, keep `AppHeader`, `h1`, helper, `QuotaStatus` outside. Inner async child calls `listHistory()`. Fallback: `<p className="text-muted-foreground text-sm">{copy.historyEmpty}</p>` is wrong for loading. Use a table-sized `Skeleton` with `motion-reduce:animate-none` (already used in `PreviewPanel`).

In `RunView`, accept `params: Promise<{ id: string }>`. Outer layout: header, heading, quota. Inner async `HistoryRunBody` awaits `params` then `readHistory(id)`.

Do not add `generateStaticParams`.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `pnpm test -- src/ui/history.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add app/history/[id]/page.tsx components/history-table.tsx components/run-view.tsx src/ui/history.test.ts
git commit -m "$(cat <<'EOF'
feat: stream history data behind a static shell

EOF
)"
```

---

### Task 6: Cached profile and settings without cookies

**Files:**
- Modify: `src/ui/profile.ts`
- Modify: `src/ui/account.ts`
- Modify: `app/api/account/route.ts`
- Modify: `components/profile-panel.tsx`
- Modify: `components/settings-panel.tsx`
- Modify: `components/settings-form.tsx`
- Test: `src/ui/profile.test.ts`

**Interfaces:**
- Consumes: `profileCacheTag`, `profileWriteTargets`, `accountDeleteTargets`, `useAppearance` from `components/theme-toggle.tsx`
- Produces: `loadProfile` still the public loader; settings no longer call `cookies()`

- [ ] **Step 1: Write the failing test**

Append to `src/ui/profile.test.ts`:

```ts
import { readFileSync } from "node:fs";

it("caches profile reads and drops layout cookies from settings", () => {
  const profile = readFileSync("src/ui/profile.ts", "utf8");
  const panel = readFileSync("components/settings-panel.tsx", "utf8");
  const account = readFileSync("app/api/account/route.ts", "utf8");
  expect(profile).toContain("'use cache'");
  expect(profile).toContain("profileCacheTag");
  expect(profile).toContain("cacheLife(\"hours\")");
  expect(panel).not.toContain("cookies");
  expect(panel).toContain("Suspense");
  expect(account).toContain("revalidateTag");
  expect(account).toContain("expire: 0");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/profile.test.ts`

Expected: FAIL

- [ ] **Step 3: Implement cache, revalidate, and UI split**

1. `'use cache: private'` user id helper in `profile.ts` (same cookie client as today).
2. Unexported `profileByUserId(userId: string)` with `'use cache'`, `cacheTag(profileCacheTag(userId))`, `cacheLife("hours")`.
3. `loadProfile` awaits private user then cached fields.
4. `updateAccountName` / `deleteSignedInAccount` success objects include `userId`.
5. `PATCH` / `DELETE` in `app/api/account/route.ts` call `profileWriteTargets` / `accountDeleteTargets` then `revalidateTag(tag, { expire: 0 })` and `revalidatePath`.
6. `ProfilePanel`: header + `h1` outside; details inside `<Suspense>`.
7. `SettingsPanel`: remove `cookies` / `parseAppearance` / `THEME_COOKIE`. Pass no server appearance. Wrap `loadProfile` in `<Suspense>`.
8. `SettingsForm`: if `appearance` is omitted, call `useAppearance()` (file is already a client component).

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `pnpm test -- src/ui/profile.test.ts src/ui/settings.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/ui/profile.ts src/ui/profile.test.ts src/ui/account.ts app/api/account/route.ts components/profile-panel.tsx components/settings-panel.tsx components/settings-form.tsx
git commit -m "$(cat <<'EOF'
feat: cache profile reads and stream settings

EOF
)"
```

---

### Task 7: Confirm public and home shells stay static

**Files:**
- Modify: none unless a page still awaits request data
- Test: `src/ui/cache-tags.test.ts`

**Interfaces:**
- Consumes: Tasks 2–6
- Produces: documented sources of `cookies()` / `headers()` only in private helpers, route handlers, and `proxy.ts`

- [ ] **Step 1: Write the failing test**

```ts
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

it("keeps pages and the root layout free of cookies()", () => {
  const blocked = [
    "app/layout.tsx",
    "app/page.tsx",
    "app/login/page.tsx",
    "app/signup/page.tsx",
    "app/forgot-password/page.tsx",
    "app/reset-password/page.tsx",
    "app/history/page.tsx",
    "app/history/[id]/page.tsx",
    "app/profile/page.tsx",
    "app/settings/page.tsx",
  ];
  for (const file of blocked) {
    expect(readFileSync(file, "utf8")).not.toContain("cookies(");
  }
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm test -- src/ui/cache-tags.test.ts`

Expected: PASS already if Tasks 5–6 landed; if FAIL, the named file still calls `cookies(` — move that call into the product component’s Suspense child or a `'use cache: private'` helper, not the page.

- [ ] **Step 3: Fix any remaining page-level awaits**

`app/page.tsx` and auth pages should stay sync default exports. Do not add `cookies()` there.

- [ ] **Step 4: Run the tests and make sure they pass**

Run: `pnpm test -- src/ui/cache-tags.test.ts src/ui/history.test.ts src/ui/profile.test.ts`

Expected: PASS

Then run `pnpm build` (needs env). Instant-navigation errors mean a `cookies()` / `await params` still sits outside `<Suspense>`. Fix that segment; do not paper over with `export const instant = false`.

- [ ] **Step 5: Commit**

```bash
git add src/ui/cache-tags.test.ts
git commit -m "$(cat <<'EOF'
test: keep UI pages free of cookies()

EOF
)"
```

---

## Self-review

1. Spec coverage: rendering map → Tasks 5–7; tags/lifetimes → Tasks 1 and 3; revalidation table → Tasks 4 and 6; no generateStaticParams → Task 5; APIs stay dynamic → Tasks 4 and 6 only add invalidation, no `use cache` in handlers; generate uncached → Task 4.
2. Placeholders: none; commands and code are concrete.
3. Types: `historyWriteTargets` / `profileWriteTargets` / `accountDeleteTargets` match Task 1 and later handler usage. Success payloads gain `userId` where handlers need it.
