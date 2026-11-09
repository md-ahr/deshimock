# DeshiMock UI

Workbench for FR-01 through FR-06. Paste SQL or Prisma, preview Bangladesh rows, download `.sql`, `.json`, and `.csv`. Pasted SQL is stored for a signed-in user and never executed.

Jobs: seed a BD demo database, get INSERT/JSON/CSV from Prisma tonight, paste production-shaped SQL without running it, and export fixtures that survive long names, null notes, and matching foreign keys. Primary goal is activation (first Generate + download), then repeat History use. Not a community product.

Dark only. English chrome (`lang="en"`). Data locale is Bangladesh. Marketing on `/` includes schema examples and sample tables. No column mapper, team admin, SSO, or billing. Hero proof includes high-fidelity product screenshots (`marketing-product-dark.jpg`, `marketing-locale-dark.jpg`, `marketing-flow.jpg`). `MarketingScreenshot` uses the same dark JPG in both themes; light mode applies an invert + hue-rotate filter so the composition matches dark mode.

## Routes

| Route | Access | Contents |
| --- | --- | --- |
| `/login` | Public | Email, password, field error, forgot-password link, link to signup |
| `/signup` | Public | Name, email, password, field error, link to login |
| `/forgot-password` | Public | Email, reset-link confirmation, link to login |
| `/reset-password` | Signed in, from the email link | New password, confirmation, field error |
| `/` | Public | Sticky header (Sign in + Sign up, or theme + account menu), display `h1`, live schema chassis, caps band, how it works, download snippets, why, limits, footer. |
| `/generate` | Public (guest trial or signed in) | Schema, row count, Generate, preview, downloads. Guests get 5 tries; signed-in users get daily quota and save. |
| `/history` | Signed in | Newest first: schema name, rows per table, local date and time, View, Delete. Runs older than 7 days are removed automatically. |
| `/history/[id]` | Signed in | Same preview and downloads as a fresh run |
| `/profile` | Signed in | Name, email, and the Pacific date the account was created |

Saved schemas are a select above the textarea, not their own route. Ask for a name after a successful run. Default it from the first table name.

`Run again` on a history row is a separate control. It counts against the daily cap (`limits.runsPerPacificDay`, tuned for GLM Legacy V1 Lite).

## Workbench

Header: the same sticky bar and `max-w-6xl` row as marketing. Wordmark `DeshiMock`, `n of {cap} runs left today` from `copy.quota`, account name with a user icon. The account menu holds the email, Profile, History, and sign out. The day resets at Pacific midnight. Say that next to the quota.

Desktop (1280): two columns under the header.

- Left (~45%): saved-schema select, label `Schema`, `Clear schema`, helper, textarea (min-height 320px, scrolls inside the field), `Rows per table` (default 20, max 100), Generate.
- Right: empty line `Generated tables show up here.` After success, one tab per table, parents first, then downloads.

390px: one column, same order. Generate stays in document order. Do not pin it over the keyboard.

History is a table, not cards. Auth is one form. No illustration panel.

One `h1` per page: `Bangladesh mock data from SQL or Prisma.`, `Generate mock data`, `History`, `Profile`, or `Sign in`.

## Files

| File | Owns |
| --- | --- |
| `app/layout.tsx` | Geist, Geist Mono, `lang="en"`, `class="dark"` on `html`, title `DeshiMock` |
| `app/globals.css` | Tokens below. After `shadcn init`, put these values back. |
| `app/page.tsx` | Imports `MarketingPage` only. No control markup. |
| `app/generate/page.tsx` | Imports `WorkbenchColumns` and quota chrome. No control markup. |
| Login, signup, forgot-password, and reset-password routes | Import `AuthForm` only |
| `app/history/page.tsx` | Imports `HistoryTable` only |
| `app/history/[id]/page.tsx` | Imports `RunView` only |
| `app/not-found.tsx` | Imports `NotFoundPanel` only |
| `app/history/[id]/not-found.tsx` | Imports `HistoryNotFoundPanel` only |
| `app/profile/page.tsx` | Imports `ProfilePanel` only |
| `components/ui/*` | shadcn primitives, registry only |
| `components/*` | Product components. Create the file, then import it. |

Server Components by default. `SchemaForm`, `PreviewPanel`, `DownloadBar`, `AuthForm`, `AppHeader`, and `MarketingDemo` are the client islands. `MarketingPage` is a Server Component. `app/error.tsx` is a client component because the framework requires it. Its reset prop is `reset`.

## Tokens

Set these in `app/globals.css`. Use `oklch` if shadcn init rewrites the file. Hex is the intent.

| Variable | Intent | Use |
| --- | --- | --- |
| `--background` | `#0a0a0a` | Page |
| `--card` | `#111111` | Schema well and preview well |
| `--border` | `#27272a` | 1px separator. No shadow. |
| `--foreground` | zinc-50 equivalent | Body. At least 4.5:1 on the page. |
| `--muted-foreground` | Passing gray only | Helper text. At least 4.5:1 on `#111111`. |
| `--primary` | Emerald, one step | Generate, Sign up, Open workbench, focus ring, Ready |
| `--primary-foreground` | Near black | Label on the emerald button |
| `--destructive` | shadcn red | Errors, always with a sentence |

Emerald is not used on links, zebra stripes, the wordmark, or borders. `html` has `class="dark"`. Do not keep a `prefers-color-scheme` light theme.

Spacing: 4, 8, 12, 16, 24, 32. Marketing section gaps may be 48 or 64 (8px multiples). Radius is the shadcn `--radius`. Generate is a rectangle, not a pill. Marketing `/`, auth, and signed-in pages share one full-bleed canvas: sticky header, `max-w-6xl` content, `px-4`. Marketing also has the live schema chassis and hairline section frames. No screenshot collage.

## Type

- UI: Geist via `next/font` in `app/layout.tsx`. Do not add Inter. Do not leave `Arial` on `body`.
- Code: Geist Mono on the schema field and SQL output. `font-variant-ligatures: none`. Tab size 2. Do not add Fira Code or JetBrains Mono.
- Scale: 12 meta, 14 UI and table cells, 16 helper, 20 workbench page title. Marketing display is 48px (`text-5xl`), 60px from `sm` (`text-6xl`), tracking-tight. Code 13px, line-height 1.5.
- Weights: 400 body, 600 labels and titles.

## Components

Pages import existing components. They do not contain textarea, button, input, table, tab, or alert markup. Do not invent a one-off layout in `app/**/page.tsx`.

Before a page imports anything:

1. If the shadcn primitive is missing from `components/ui`, add that one primitive from the registry.
2. If the product component is missing from `components/`, create that file. It may only compose `components/ui` primitives.
3. Then import it on the page that needs it.

Do not restyle `components/ui`. Do not hand-write a primitive. Do not add a second component library.

| Product component | Page | Primitives it may use |
| --- | --- | --- |
| `components/brand-mark.tsx` | Header and public shell | none |
| `components/marketing-header.tsx` | `/` | button, `BrandMark`, `ThemeToggle`, `UserMenu` |
| `components/marketing-footer.tsx` | `/` | `BrandMark` |
| `components/marketing-page.tsx` | `/` | button, `MarketingHeader`, `MarketingDemo`, `MarketingFooter`, `MarketingScreenshot` |
| `components/marketing-screenshot.tsx` | `/` | none |
| `components/marketing-limits.tsx` | `/` | none |
| `components/marketing-demo.tsx` | `/` | button, table, tabs |
| `components/app-header.tsx` | Every signed-in page, inside `WorkbenchFrame` | button |
| `components/workbench-frame.tsx` | Every signed-in page | `AppHeader` |
| `components/auth-form.tsx` | `/login`, `/signup` | card, label, input, button, `IconInput`, `PasswordInput` |
| `components/icon-input.tsx` | Auth name and email fields | input |
| `components/password-input.tsx` | Auth and settings password fields | input, button |
| `components/public-shell.tsx` | Auth, `not-found`, `error` | button |
| `components/workbench-columns.tsx` | `/generate` | `SchemaForm`, `PreviewPanel` |
| `components/schema-form.tsx` | `/generate` | label, textarea, input, button |
| `components/preview-panel.tsx` | `/generate`, `/history/[id]` | card, tabs, skeleton, alert |
| `components/download-bar.tsx` | `/generate`, `/history/[id]` | button |
| `components/history-table.tsx` | `/history` | table, button, `HistoryTime`, `HistoryDeleteButton` |
| `components/history-time.tsx` | `/history` | none |
| `components/history-delete-button.tsx` | `/history`, `/history/[id]` | button, alert-dialog |
| `components/settings-form.tsx` | `/settings` | button, input, label, alert-dialog, `PasswordInput` |
| `components/run-view.tsx` | `/history/[id]` | button, `PreviewPanel`, `DownloadBar`, `HistoryDeleteButton` |
| `components/status-panel.tsx` | `not-found`, `error` | card, button |
| `components/profile-panel.tsx` | `/profile` | card |

`table` joins the registry only when `HistoryTable` is being built. Same for input, label, tabs, and alert: add the primitive in the step that first needs it.

## States

| State | UI | Blocked |
| --- | --- | --- |
| Empty | Helper and empty preview | Generate, until the textarea has text |
| Bad row count | Error on the number field | Generate for blank, 0, or above 100 |
| Paste over 100 KB | Error on the schema, text kept | Generate |
| More than 8 tables | Error on the schema, text kept | Generate |
| Not SQL or Prisma | Error on the schema, text kept | Generate |
| SQL or Prisma with no readable table | Error on the schema, text kept | Generate |
| In flight | Skeleton plus the table name in progress. Button label `Generating…`. `aria-busy` | A second Generate |
| Success | Tabs, rows, downloads. Quota decremented | Nothing |
| Parse, safety, or bad JSON | One alert above the result. Schema kept | Downloads |
| Quota already 0 | Header `0 of {cap}`. Pacific reset sentence | Generate |
| History detail | `Saved run. No new generation.` A Back control with an arrow returns to `/history`. Delete removes that run. | Generate is hidden |
| History older than 7 days | The row is gone from History and from the saved-schema select | View and Delete |
| Missing page | `Page not found` plus `That URL is not a DeshiMock page.` One `Back to home` control | — |
| Missing history run | `This run is not available.` plus the 7-day sentence. One `Back to home` control | Preview and downloads |
| Thrown page error | `Something went wrong.` plus `This page could not be shown. Try again.` `Try again` reloads the page. Does not show `error.message` | — |

A failed run produces no file. There is no partial download.

Progress may last up to 8 seconds. Name the step: `Reading schema`, then `Generating departments` (the real table name).

## Fixture rows

Use these in previews, stories, and tests. Not lorem, not Western names.

- Districts: Dhaka, Sylhet, Chattogram.
- `Fatema Akter`, mobile `01712345678`, 10-digit NID, salary `45000`.
- `Mohammad Abdullah Al Faruque Chowdhury`. The cell wraps or truncates. The full string stays available.
- Mobiles also include `018…`, `019…`, and `+8801712345678` when the column is text.
- Nullable `notes`: one empty cell, and `House 12, Road 4, Dhanmondi` so CSV quoting is visible.
- `payroll_items.employee_id` equals an `employees.id` from the same run. Both tabs show that id.

Nulls only on nullable columns. Primary keys and `NOT NULL` stay filled.

## Copy

- Schema helper: `SQL CREATE TABLE or Prisma. We parse it. We do not run it.`
- Unrecognized paste: `Paste a SQL CREATE TABLE statement or a Prisma model.`
- Unreadable SQL or Prisma: `Could not read a table. Finish each CREATE TABLE with a semicolon, or close each Prisma model.`
- Clear control: `Clear schema`. It empties the field and leaves the row count. Escape does not clear the schema.
- Schema name: label `Schema name`. Helper `Saved to your account. Not executed.` Required: `Enter a schema name.`
- Storage: `Saved to your account. Not executed.`
- Empty preview: `Generated tables show up here.`
  Helper `Paste SQL or Prisma on the left, then Generate.`
- In flight: `Generating…`
- Success status: `Ready`
- History banner: `Saved run. No new generation.`
- History retention: `Runs older than 7 days are removed automatically.`
- History empty: `No saved runs yet.` Helper `Generate mock data on the workbench first.` Control `Generate`.
- Missing page: `Page not found`. Helper `That URL is not a DeshiMock page.` Control `Back to home`.
- Missing history run: `This run is not available.` Helper `It may have been deleted, or it is older than 7 days.`
- History load error: `This saved run could not be loaded.` Helper `Go back home and try opening it from History.`
- Thrown page error: `Something went wrong.` Helper `This page could not be shown. Try again.`
- History delete: `Delete`. Confirm with `Delete this saved run? This cannot be undone.`
- Account delete: type the account email, then confirm with `Delete this account?` in a dialog. `This cannot be undone.`
- Profile: title `Profile`. Helper `Your name is shown on the account menu.` Labels `Name`, `Email`, and `Member since`. A missing value says `Not set`. The member date includes `Pacific time`. A missing profile says `Your profile is not available right now.`
- Quota: `n of {cap} runs left today` (`copy.quota`)
- Marketing title: `Bangladesh mock data from SQL or Prisma.`
- Marketing help: `Paste a schema. Get names, phones, districts, and related rows.`
- Marketing steps: `Paste SQL or Prisma.` `Generate Bangladesh rows.` `Download .sql, .json, and .csv.`
- Sample heading: `Sample employees`
- Related heading: `Sample payroll_items`. Helper `employee_id matches an employees.id from the same run.`
- Schema heading: `Paste a schema`. Helper `SQL CREATE TABLE or a Prisma model.`
- Downloads heading: `Downloads`
- Limits heading: `Limits`. Include `copy.marketingQuota`.
- How it works: `How it works`
- Marketing trust: `We parse it. We do not run it.`
- Open workbench: `Open workbench`
- Marketing hero CTA (guest): `Try it` → workbench. Signed in: `Open workbench`.
- Footer blurb: `Generate Bangladesh mock data from SQL or Prisma.`
- Footer groups: `Account`, `Social`. Guest Account is `Sign up`, `Sign in`, and `Forgot password?`. Social is Facebook, LinkedIn, and Twitter, each with its icon. Copyright `© 2026 DeshiMock`.
- Why: `Why DeshiMock`. Points: Bangladesh-first rows, parse not run, real foreign keys, SQL JSON CSV.
- Demo: `Try a schema`. Control `Copy schema`. Success `Copied.`
- Limits, shown before the user hits them: `Default 20 rows, maximum 100.` `Maximum 8 tables.` `One run at a time.`
- Download names: `deshimock-employees.sql` (table or schema slug, lowercase). One table downloads that CSV. Two or more tables download a zip of CSVs.
- Sign-in footer: `Need an account?` then the `Sign up` link. Sign-up and forgot-password footer: `Already have an account?` then the `Sign in` link.
- Forgot password: `Enter the email on your account. We will send a reset link.` After a request: `Check your email for a reset link.` An invalid link: `This reset link is invalid or expired. Request a new one.` A security wait counts down as `Try again in n seconds.` and the send button stays disabled until it reaches zero.
- Auth emails: DeshiMock wordmark, dark `#0a0a0a` well, emerald button. Subjects include `DeshiMock`. Confirmation says you signed up to generate Bangladesh mock data from SQL or Prisma. Unrequested mail says `If you did not ask for this, you can ignore this email.` Do not mention Supabase.
- New password: both fields required, at least 6 characters, and the same value. `Enter the same password in both fields.`

Do not say the schema is discarded. Do not offer a repair prompt.

## Accessibility

WCAG 2.1 AA on every shipped screen.

- Every control has a visible label. Password fields include a `Show password` / `Hide password` eye control. Name, email, and password fields also show a decorative user, mail, or lock icon.
- Tab order: quota and account, saved schema, schema name, Clear schema, textarea, row count, Generate, tabs, table, downloads.
- Marketing tab order: wordmark, theme, header Sign in / Sign up or account menu, hero CTAs, demo SQL/Prisma tabs, Copy schema, sample table tabs, footer links.
- Progress is `aria-live="polite"`. Field validation stays on the control. Action success and error use a toast.
- On a validation error, focus the alert. On a successful generate, focus the preview heading. Do not move focus on each progress tick.
- Escape does not clear the schema.
- Skeleton pulse is off under `prefers-reduced-motion: reduce`.
- Color is never the only status signal.

## Build order

Follow `docs/superpowers/plans/2026-10-05-deshimock-execution.md` Tasks 1 through 33 in that order. Each task is one behavior, one failing Vitest, then the minimum code. For a screen task, add any missing primitive, create any missing product component, then mount it. Do not skip ahead by writing the markup on the page.

1. Tasks 1–9. Config, tokens, and the dark shell. Title `DeshiMock`, Geist, no starter marketing.
2. Tasks 10–24. Paste checks, IR, Bangladesh rows, exports, quota, Gemini, the route gate, and the migration file. Do not run that SQL.
3. Task 25. Empty workbench. Labeled schema. Generate disabled.
4. Task 26. Validation on the field. 100 KB, 8 tables, row bounds.
5. Task 27. Progress. Skeleton and named status.
6. Task 28. Preview. Fixture rows. Parent tabs first.
7. Task 29. Downloads. `.sql`, `.json`, `.csv`, zip when multi-table.
8. Task 30. Auth screens. Field errors. Keyboard submit.
9. Task 31. History reopen. No Gemini call.
10. Task 32. `POST /api/generate`. One in-flight run. `runsPerPacificDay` per Pacific day. No history insert.
11. Task 33. Name the schema, save it, pick a saved schema, Run again.

## Screen exit

Keyboard-only: sign in, paste, generate, switch tabs, download, open history. Record contrast for body text, helper text, the emerald button label, and the textarea edge (3:1).
