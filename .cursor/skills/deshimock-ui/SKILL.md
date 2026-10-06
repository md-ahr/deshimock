---
name: deshimock-ui
description: Builds DeshiMock screens from the workbench spec in docs/ui.md. Use when editing layout, pages, globals.css, design tokens, auth screens, history, the schema field, preview, downloads, empty states, loading states, or accessibility.
---

# UI

1. Read `docs/ui.md` once. Follow the `ui` rule. Do not load a general frontend-design skill.
2. Ship the next unchecked task in `docs/superpowers/plans/2026-10-05-deshimock-execution.md`. That order is also the build order in `docs/ui.md`. Behavior still starts with one failing Vitest (`deshimock-tdd`).
3. Theme through `app/globals.css`. Pages only import components listed in `docs/ui.md`. Do not write control markup in `app/**/page.tsx`.
4. If `components/ui/<name>` is missing, add that primitive with `deshimock-shadcn` before using it. If `components/<name>.tsx` is missing, create that product component from primitives, then import it on the page.
5. Client components are only `SchemaForm`, `PreviewPanel`, `DownloadBar`, `AuthForm`, `AppHeader`, `MarketingDemo`, and `app/error.tsx`. The error page calls `reset`.
6. Before finishing a screen, check its state row, exact copy, keyboard order, and contrast in `docs/ui.md`.
