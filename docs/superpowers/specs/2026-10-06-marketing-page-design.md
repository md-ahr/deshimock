# Marketing page design

Date: 2026-10-06

## Goal

A public root URL that explains DeshiMock so the product can be shared. Generate stays behind an account.

## Routes

| Route | Access | Contents |
| --- | --- | --- |
| `/` | Anyone | Lean marketing. Signed-in users are not redirected. |
| `/generate` | Signed in | Current workbench. |
| `/login`, `/signup`, `/forgot-password` | Guests | Unchanged. Signed-in visitors go to `/generate`. |
| `/history`, `/profile`, `/settings`, `/reset-password` | Signed in | Unchanged. |

`BrandMark` stays on `/`. 404 `Back to home` stays `/`. Workbench nav `Generate`, history empty-state `Generate`, and post-auth `router.push` use `/generate`.

`/` is neither an auth public path nor a protected path. Unsigned visitors are not sent to login. Signed-in visitors are not sent to the workbench.

## Page

`app/page.tsx` imports `MarketingPage` only. `app/generate/page.tsx` mounts today’s workbench (`AppHeader`, quota, `SchemaForm`, `PreviewPanel`).

`MarketingPage` is a Server Component. Session is read in a `'use cache: private'` helper, not in the page file. Static fallback is the guest chrome so Cache Components can prerender `/`.

Guest header: wordmark + theme toggle (same as `PublicShell`). Signed-in header: wordmark, `Open workbench`, theme toggle, `UserMenu`. No quota. No Generate/History tabs.

Body: hero (`h1` + help + CTAs), three steps, one fixture sample table, trust line. Guest footer repeats Sign up / Sign in. Signed-in footer has no extra CTAs.

No illustrations, no extra type scale, no guest generate.

## Copy

| Slot | Text |
| --- | --- |
| `h1` | `Bangladesh mock data from SQL or Prisma.` |
| Hero help | `Paste a schema. Get names, phones, districts, and related rows.` |
| Primary (guest) | `Sign up` → `/signup` |
| Secondary (guest) | `Sign in` → `/login` |
| Signed-in CTA | `Open workbench` → `/generate` |
| Step 1 | `Paste SQL or Prisma.` |
| Step 2 | `Generate Bangladesh rows.` |
| Step 3 | `Download .sql, .json, and .csv.` |
| Sample heading | `Sample rows` |
| Trust | `We parse it. We do not run it.` |

Sample row: `Fatema Akter`, `01712345678`, Dhaka.

Document title remains `DeshiMock`. Workbench `h1` remains `Generate mock data`.

Emerald primary is allowed on Sign up and Open workbench (same as Generate).

## Out of scope

Guest generate, FAQ, feature grid, live schema mock, billing, light-only marketing, changing quota or history rules.
