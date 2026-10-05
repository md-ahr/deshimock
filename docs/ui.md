# DeshiMock UI

Workbench for FR-01 through FR-06. Paste SQL or Prisma, preview Bangladesh rows, download `.sql`, `.json`, and `.csv`. Pasted SQL is stored for a signed-in user and never executed.

Dark only. English chrome (`lang="en"`). Data locale is Bangladesh. No marketing page, column mapper, light theme, team admin, SSO, or billing.

## Routes

| Route | Access | Contents |
| --- | --- | --- |
| `/login` | Public | Email, password, field error, forgot-password link, link to signup |
| `/signup` | Public | Name, email, password, field error, link to login |
| `/forgot-password` | Public | Email, reset-link confirmation, link to login |
| `/reset-password` | Signed in, from the email link | New password, confirmation, field error |
| `/` | Signed in | Schema, row count, Generate, preview, downloads |
| `/history` | Signed in | Newest first: schema name, rows per table, time, Open |
| `/history/[id]` | Signed in | Same preview and downloads as a fresh run |

Saved schemas are a select above the textarea, not their own route. Ask for a name after a successful run. Default it from the first table name.

`Run again` on a history row is a separate control. It counts against the daily 20.

## Workbench

Header: wordmark `DeshiMock`, `n of 20 runs left today`, account email, sign out. The day resets at Pacific midnight. Say that next to the quota.

Desktop (1280): two columns under the header.

- Left (~45%): saved-schema select, label `Schema`, helper, textarea (min-height 320px, scrolls inside the field), `Rows per table` (default 20, max 100), Generate.
- Right: empty line `Generated tables show up here.` After success, one tab per table, parents first, then downloads.

390px: one column, same order. Generate stays in document order. Do not pin it over the keyboard.

History is a table, not cards. Auth is one form. No illustration panel.

One `h1` per page: `Generate mock data`, `History`, or `Sign in`.

## Files

| File | Owns |
| --- | --- |
| `app/layout.tsx` | Geist, Geist Mono, `lang="en"`, `class="dark"` on `html`, title `DeshiMock` |
| `app/globals.css` | Tokens below. After `shadcn init`, put these values back. |
| `app/page.tsx` | Imports the workbench components. No control markup. |
| Login, signup, forgot-password, and reset-password routes | Import `AuthForm` only |
| `app/history/page.tsx` | Imports `HistoryTable` only |
| `app/history/[id]/page.tsx` | Imports `RunView` only |
| `components/ui/*` | shadcn primitives, registry only |
| `components/*` | Product components. Create the file, then import it. |

Server Components by default. `SchemaForm`, `PreviewPanel`, `DownloadBar`, `AuthForm`, and `AppHeader` are the client islands. `app/error.tsx` is a client component because the framework requires it. Its reset prop is `reset`.

## Tokens

Set these in `app/globals.css`. Use `oklch` if shadcn init rewrites the file. Hex is the intent.

| Variable | Intent | Use |
| --- | --- | --- |
| `--background` | `#0a0a0a` | Page |
| `--card` | `#111111` | Schema well and preview well |
| `--border` | `#27272a` | 1px separator. No shadow. |
| `--foreground` | zinc-50 equivalent | Body. At least 4.5:1 on the page. |
| `--muted-foreground` | Passing gray only | Helper text. At least 4.5:1 on `#111111`. |
| `--primary` | Emerald, one step | Generate, focus ring, Ready |
| `--primary-foreground` | Near black | Label on the emerald button |
| `--destructive` | shadcn red | Errors, always with a sentence |

Emerald is not used on links, zebra stripes, the wordmark, or borders. `html` has `class="dark"`. Do not keep a `prefers-color-scheme` light theme.

Spacing: 4, 8, 12, 16, 24, 32. Radius is the shadcn `--radius`. Generate is a rectangle, not a pill.

## Type

- UI: Geist via `next/font` in `app/layout.tsx`. Do not add Inter. Do not leave `Arial` on `body`.
- Code: Geist Mono on the schema field and SQL output. `font-variant-ligatures: none`. Tab size 2. Do not add Fira Code or JetBrains Mono.
- Scale: 12 meta, 14 UI and table cells, 16 helper, 20 page title. Code 13px, line-height 1.5.
- Weights: 400 body, 600 labels and the page title.

## Components

Pages import existing components. They do not contain textarea, button, input, table, tab, or alert markup. Do not invent a one-off layout in `app/**/page.tsx`.

Before a page imports anything:

1. If the shadcn primitive is missing from `components/ui`, add that one primitive from the registry.
2. If the product component is missing from `components/`, create that file. It may only compose `components/ui` primitives.
3. Then import it on the page that needs it.

Do not restyle `components/ui`. Do not hand-write a primitive. Do not add a second component library.

| Product component | Page | Primitives it may use |
| --- | --- | --- |
| `components/app-header.tsx` | Every signed-in page | button |
| `components/auth-form.tsx` | `/login`, `/signup` | card, label, input, button |
| `components/schema-form.tsx` | `/` | label, textarea, input, button |
| `components/preview-panel.tsx` | `/`, `/history/[id]` | card, tabs, skeleton, alert |
| `components/download-bar.tsx` | `/`, `/history/[id]` | button |
| `components/history-table.tsx` | `/history` | table |
| `components/run-view.tsx` | `/history/[id]` | `PreviewPanel`, `DownloadBar` |

`table` joins the registry only when `HistoryTable` is being built. Same for input, label, tabs, and alert: add the primitive in the step that first needs it.

## States

| State | UI | Blocked |
| --- | --- | --- |
| Empty | Helper and empty preview | Generate, until the textarea has text |
| Bad row count | Error on the number field | Generate for blank, 0, or above 100 |
| Paste over 100 KB | Error on the schema, text kept | Generate |
| More than 8 tables | Error on the schema, text kept | Generate |
| In flight | Skeleton plus the table name in progress. Button label `Generating…`. `aria-busy` | A second Generate |
| Success | Tabs, rows, downloads. Quota decremented | Nothing |
| Parse, safety, or bad JSON | One alert above the result. Schema kept | Downloads |
| Quota already 0 | Header `0 of 20`. Pacific reset sentence | Generate |
| History detail | `Saved run. No new generation.` | Generate is hidden |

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
- Storage: `Saved to your account. Not executed.`
- Empty preview: `Generated tables show up here.`
- In flight: `Generating…`
- Success status: `Ready`
- History banner: `Saved run. No new generation.`
- Quota: `n of 20 runs left today`
- Limits, shown before the user hits them: `Default 20 rows, maximum 100.` `Maximum 8 tables.` `One run at a time.`
- Download names: `deshimock-employees.sql` (table or schema slug, lowercase). One table downloads that CSV. Two or more tables download a zip of CSVs.
- Sign-in footer: `Need an account?` then the `Sign up` link. Sign-up and forgot-password footer: `Already have an account?` then the `Sign in` link.
- Forgot password: `Enter the email on your account. We will send a reset link.` After a request: `Check your email for a reset link.` An invalid link: `This reset link is invalid or expired. Request a new one.` A security wait counts down as `Try again in n seconds.` and the send button stays disabled until it reaches zero.
- New password: both fields required, at least 6 characters, and the same value. `Enter the same password in both fields.`

Do not say the schema is discarded. Do not offer a repair prompt.

## Accessibility

WCAG 2.1 AA on every shipped screen.

- Every control has a visible label.
- Tab order: quota and account, saved schema, textarea, row count, Generate, tabs, table, downloads.
- Progress is `aria-live="polite"`. Errors are `assertive`.
- On error, focus the alert. On success, focus the preview heading. Do not move focus on each progress tick.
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
10. Task 32. `POST /api/generate`. One in-flight run. 20 per Pacific day. No history insert.
11. Task 33. Name the schema, save it, pick a saved schema, Run again.

## Screen exit

Keyboard-only: sign in, paste, generate, switch tabs, download, open history. Record contrast for body text, helper text, the emerald button label, and the textarea edge (3:1).
