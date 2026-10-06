# Cache Components (SSG + PPR) Design

Date: 2026-10-06

## Goal

Prerender a static shell for every UI route. Stream user-specific data behind `<Suspense>`. Keep route handlers fully dynamic. After a user write, expire related caches so the next read is fresh.

Classic SSG of signed-in pages (history rows, profile fields) is not possible: those reads need the session cookie. Next.js 16 PPR is Cache Components (`cacheComponents: true`), not `experimental.ppr`.

## Non-goals

- Caching `POST /api/generate` or Gemini output
- Caching quota (lives in the client `QuotaStatus` + Supabase)
- `generateStaticParams` for `/history/[id]` (IDs are per-user; enumerating them at build is wrong)
- `instant = false` as the end state
- Server Actions (mutations stay in existing route handlers)
- Changing `proxy.ts` auth redirects

## Rendering map

| Route | Shell | Request-time hole | Cache |
| --- | --- | --- | --- |
| `/login`, `/signup`, `/forgot-password`, `/reset-password` | Full page | None | None |
| `/` | Header, titles, client workbench | None in RSC | None |
| `/history` | Header, title, empty chrome | History rows | `use cache` keyed by user id |
| `/history/[id]` | Header, title | Run payload | `use cache` keyed by user id + id |
| `/profile` | Header, title | Profile fields | `use cache` keyed by user id |
| `/settings` | Header, title | Profile fields | Same profile cache. Theme from the client, not `cookies()` |
| `/api/*` | n/a | Entire handler | No `use cache` |

`proxy.ts` still gates signed-in vs public paths. That is the network boundary. It does not make the RSC tree dynamic.

Root layout stays free of `cookies()` / `headers()`. Theme stays the pre-paint cookie script.

## Data access

Do not `await cookies()` or `getUser()` at the top of a layout or page.

1. Resolve the user in a `'use cache: private'` helper (session cookie, browser-private, default `cacheLife`).
2. Pass only `userId` into `'use cache'` loaders. Tag and lifetime live in those loaders.
3. Keep `Date.now()` / `new Date()` and `purgeExpiredHistory` **outside** `'use cache'`. Filter expired rows after the cached read (`keptHistory`).
4. Keep loaders unexported (or wrap so callers cannot pass another user's id).

### Tags (plain text; ids only, never email)

- `history:{userId}` — list and any run for that user
- `history-run:{id}` — one saved run
- `profile:{userId}` — profile and settings fields

### Lifetimes (`cacheLife` presets)

- Session (`use cache: private`): omit explicit profile → `default` (about 5 minutes client stale)
- History list: `minutes` (list changes when the user saves or deletes)
- Saved run: `hours` (immutable until delete)
- Profile: `hours` (name changes rarely)

## Revalidation (route handlers)

`updateTag` is Server Actions only. Handlers must use `revalidateTag(tag, { expire: 0 })` so the next navigation waits for a fresh read (read-your-own-writes). Do not use `profile: "max"` for these tags.

Also call `revalidatePath` for the visible pages.

| Mutation | Tags | Paths |
| --- | --- | --- |
| `POST /api/history` | `history:{userId}` | `/history` |
| `DELETE /api/history/[id]` | `history:{userId}`, `history-run:{id}` | `/history`, `/history/{id}` |
| `PATCH /api/account` | `profile:{userId}` | `/profile`, `/settings` |
| `DELETE /api/account` | `profile:{userId}`, `history:{userId}` | `/profile`, `/settings`, `/history` |
| `POST /api/generate` | none | none |

## UI split (pages stay thin)

Pages keep importing one product component. That component owns `<Suspense>`: static chrome (header, `h1`) outside; the `cookies()` / loader await inside a child.

`/history/[id]` must not `await params` in the page. Pass the `params` promise into `RunView`. Await `id` inside the Suspense child.

Fallbacks: existing skeleton / muted copy patterns. `motion-reduce:animate-none` on pulse. One `h1` per page, still outside the hole.

Settings appearance: drop `cookies()` from `SettingsPanel`. `SettingsForm` reads the document/theme context like `ThemeToggle`.

## Constraints (existing product)

- Pages import `components/*` only. No control markup in `app/**/page.tsx`.
- `use client` stays on the listed islands plus `app/error.tsx`.
- Behavior: one failing Vitest, then the minimum TypeScript. Cache tag strings and revalidate target lists are domain logic in `src/`.
- Never execute pasted SQL.
- Stay on the current branch.
