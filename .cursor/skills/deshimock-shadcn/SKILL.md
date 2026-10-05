---
name: deshimock-shadcn
description: Adds shadcn/ui primitives to DeshiMock. Use when building the schema form, skeleton, results, or download controls.
---

# shadcn

Use the shadcn MCP. Do not browse the whole registry.

1. If `components.json` is missing: `pnpm dlx shadcn@latest init` (Tailwind 4, App Router).
2. `search_items_in_registries` for the one missing primitive that a `components/` file is about to import.
3. `get_add_command_for_items`, then run that command.
4. `get_audit_checklist` once at the end.

Import primitives from `@/components/ui/...` inside `components/` only. Pages import those product components. Do not restyle the primitives. Do not hand-write `components/ui`.
