---
name: deshimock-tdd
description: Test-first loop for DeshiMock behavior changes using Vitest. Use when adding features, fixing bugs, or changing TypeScript behavior.
---

# DeshiMock TDD

Do not load the global test-driven-development skill. Follow this loop.

1. State one behavior.
2. Add one `*.test.ts` beside the module. Run `pnpm test -- path/to/file.test.ts`. Confirm it fails because the behavior is missing.
3. Write the minimum code that passes.
4. Re-run that file. Refactor only while green.
5. Stop. On failure, say the failing test name only. A `src/` edit with zero related tests is a failure: the stop hook sends that back.

Domain logic is plain TypeScript tested in Node. Mock Gemini at the HTTP boundary. Do not mock foreign-key checks, phone rules, or export formatting.

`touch .cursor/skip-test-loop` skips the next stop-hook run (config or docs only). The hook deletes that file.

Commands:

```bash
pnpm test -- src/foo.test.ts
pnpm test
```
