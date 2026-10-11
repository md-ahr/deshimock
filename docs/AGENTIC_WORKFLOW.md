# DeshiMock Agentic Workflow

This document describes how to work with AI coding agents in the DeshiMock repository. It covers planning, implementing, testing, reviewing, and shipping changes.

---

## Overview

DeshiMock uses Cursor with rules, skills, and hooks to guide agents. The workflow ensures:

1. **Security**: SQL never executed, secrets protected, inputs validated
2. **Quality**: TDD with Vitest, minimum viable code
3. **Consistency**: BD locale data, UI patterns from `docs/ui.md`
4. **Velocity**: Hooks catch issues early, skills provide recipes

---

## Cursor Modes

### Ask Mode

For exploration, questions, and understanding.

**Use when:**
- Understanding the codebase
- Asking about requirements
- Getting explanations of code
- Quick questions about rules or conventions

**Tips:**
- Reference files with `@src/locale/bd.ts`
- Ask about rules with "what does the security rule say?"
- Request code reviews without changes

### Agent Mode

For implementing changes with full autonomy.

**Use when:**
- Implementing features across multiple files
- Refactoring modules
- Adding new data types with tests
- Making multi-step changes

**Tips:**
- Start with clear intent: "implement the bd.bank_account semantic"
- Agent maintains context across files and runs tools
- Review the diff before accepting
- Agent can run tests, lint, and format automatically

### Plan Mode

For structured planning before implementation.

**Use when:**
- Complex features requiring multiple steps
- Understanding dependencies between changes
- Breaking down large tasks
- Reviewing approach before coding

**Tips:**
- Use for features touching 3+ files
- Plan generates a checklist of steps
- Review and adjust the plan before executing
- Switch to Agent mode to implement the plan

### Cloud Agents (Background)

For long-running autonomous tasks that run in the background.

**Use when:**
- Large refactoring across many files
- Running full test suites
- Implementing entire features end-to-end
- PR preparation and review

**Tips:**
- Provide detailed instructions in the prompt
- Rules and skills guide unsupervised work
- Cloud agents work on their own branch
- Review PRs carefully before merging
- Use for tasks that would take >5 minutes interactively

---

## Workflow Stages

### 1. Plan

Before writing code, understand the requirement.

**For features:**
1. Check `docs/PRD.md` for requirements
2. Check `docs/ui.md` for UI contracts
3. Identify affected modules
4. Estimate scope (files, tests, migrations)

**For bugs:**
1. Reproduce the issue
2. Identify root cause
3. Determine fix scope

**Agent prompt example:**
```
I need to add bank account number support. What files would I need to change? 
Don't make changes yet, just outline the plan.
```

### 2. Implement (TDD)

Follow test-driven development:

1. **Write failing test first**
   ```typescript
   // src/generators/bd.test.ts
   it('generates valid BD bank account', () => {
     const account = generateBankAccount(0, 42);
     expect(account).toMatch(/^\d{13}$/);
   });
   ```

2. **Run test to confirm it fails**
   ```bash
   pnpm test -- src/generators/bd.test.ts
   ```

3. **Write minimum code to pass**
   ```typescript
   // src/generators/bd.ts
   export function generateBankAccount(index: number, seed: number): string {
     return String(1000000000000 + index);
   }
   ```

4. **Run test to confirm it passes**
   ```bash
   pnpm test -- src/generators/bd.test.ts
   ```

5. **Refactor while green**

**Agent prompt example:**
```
Add a failing test for BD bank account generation, then implement the minimum code to pass it.
Follow the deshimock-tdd skill.
```

### 3. Verify

Before submitting, verify the change:

```bash
# Run all tests
pnpm test

# Type check
pnpm typecheck

# Lint
pnpm lint

# Format check
pnpm format:check

# Build
pnpm build
```

**Stop hook:** The TDD stop hook runs automatically on completion and re-runs related tests. If tests fail, it loops back for fixes (up to 3 times).

### 4. Review

Use the agent for code review:

**Self-review:**
```
Review my changes for:
1. Security (no secret exposure, no SQL execution)
2. BD locale compliance (names, phones, districts)
3. Test coverage
4. Code style
```

**Request review:**
```
Review this function for edge cases and suggest tests:
@src/generators/bd.ts
```

### 5. PR

Commit and push with conventional commit:

```bash
git add .
git commit -m "feat: add BD bank account semantic type"
git push -u origin feature/bank-account
```

Create PR:
- Title: `feat: add BD bank account semantic type`
- Body: Describe what, why, testing done
- Link related issues

---

## Rules Reference

Rules are in `.cursor/rules/*.mdc`. They're loaded based on `alwaysApply` and `globs`.

| Rule | Scope | Purpose |
|------|-------|---------|
| `deshimock.mdc` | Always | Core invariants, stack, TDD |
| `security.mdc` | `src/**,app/api/**` | SQL execution ban, secrets, validation |
| `llm.mdc` | `src/llm/**,src/semantics/**` | Provider abstraction, Zod validation |
| `testing.mdc` | `**/*.test.ts` | TDD loop, test structure |
| `next-app.mdc` | `app/**` | Server Components, route handlers |
| `route-handlers.mdc` | `app/api/**` | Auth, secrets, response shape |
| `ui.mdc` | `app/**,components/**` | Tokens, copy, accessibility |
| `shadcn.mdc` | `app/**,components/**` | Primitive usage |
| `bd-locale.mdc` | On demand | BD data formats, FK rules |
| `gemini.mdc` | On demand | Model boundaries |
| `supabase.mdc` | On demand | Auth, RLS, history schema |
| `cloudflare.mdc` | `wrangler.jsonc` | Workers limits, secrets |

---

## Skills Reference

Skills are repeatable workflows in `.cursor/skills/*/SKILL.md`.

| Skill | When to Use |
|-------|-------------|
| `deshimock-tdd` | Any behavior change |
| `deshimock-ui` | Screen changes, components |
| `deshimock-generate` | Generation pipeline, exports |
| `deshimock-gemini` | LLM integration |
| `deshimock-supabase` | Auth, history, migrations |
| `deshimock-shadcn` | Adding UI primitives |
| `deshimock-semantic` | Adding data types/generators |
| `deshimock-generator-tests` | Writing tests for generators (determinism, validity, FKs) |
| `deshimock-export` | Adding export formats |
| `deshimock-migration` | Database changes |
| `deshimock-deploy` | Production deployment |
| `deshimock-debug` | Production bug investigation |

**Agent prompt example:**
```
Follow the deshimock-semantic skill to add support for BD division names.
```

```
Follow the deshimock-generator-tests skill to add tests for the new phone generator.
```

---

## Hooks Reference

Hooks in `.cursor/hooks.json` run automatically at specific lifecycle events.

| Hook | Event | Purpose |
|------|-------|---------|
| `block-secrets.mjs` | `beforeFileRead`, `beforeFileEdit` | Block `.env*`, `.dev.vars*` files |
| `block-dangerous.mjs` | `beforeShell` | Block `rm -rf /`, secret echo, force push |
| `record-edit.mjs` | `afterFileEdit` | Track edited files for verification |
| `format-lint.mjs` | `afterFileEdit` | Format and lint edited files with Prettier/ESLint |
| `verify-stop.mjs` | `stop` | Run typecheck and related tests before agent finishes |

### How Hooks Work

1. **Blocking hooks** (`before*`) can reject operations with a reason
2. **After-edit hooks** run on each file edit to maintain code quality
3. **Stop hook** runs when the agent completes, can loop up to 3 times if issues found

### Skip Verification Hook

For docs/config only changes (no code):

```bash
touch .cursor/skip-test-loop
```

The hook deletes this file after one skip.

---

## Review Checklist

Before considering work complete:

### Security
- [ ] No SQL execution with user input
- [ ] No secrets in client code
- [ ] No secrets in logs or errors
- [ ] Input validated (size, format)

### Quality
- [ ] Tests written first (TDD)
- [ ] All tests pass
- [ ] Type check passes
- [ ] Lint passes

### BD Locale
- [ ] Names: Latin-script Bengali
- [ ] Phones: 11 digits, 017/018/019
- [ ] Districts: From `districts.ts`
- [ ] Money: BDT numeric

### UI (if applicable)
- [ ] Follows `docs/ui.md`
- [ ] Uses existing components
- [ ] WCAG 2.1 AA compliance
- [ ] Keyboard accessible

### Documentation
- [ ] Code is self-documenting
- [ ] Complex logic has comments
- [ ] API changes documented
- [ ] Migrations documented

---

## Common Patterns

### Adding a New Feature

1. Check requirements in `docs/PRD.md`
2. Check UI in `docs/ui.md`
3. Write failing test
4. Implement minimum code
5. Add more tests for edge cases
6. Update documentation if needed
7. Create PR

### Fixing a Bug

1. Reproduce with a failing test
2. Fix the bug
3. Verify test passes
4. Check for similar bugs
5. Add regression test if needed
6. Create PR

### Refactoring

1. Ensure tests exist for current behavior
2. Make change
3. Verify tests still pass
4. Update tests if behavior changes
5. Create PR

### Database Changes

1. Create migration file (don't execute)
2. Update TypeScript types
3. Update affected code
4. Write tests
5. Document migration
6. Create PR
7. Operator applies migration separately

---

## Keeping Rules and Skills Current

As the codebase evolves, update documentation:

### When to Update Rules

- New security requirements → `security.mdc`
- New conventions → `deshimock.mdc`
- New file patterns → adjust `globs`

### When to Update Skills

- Workflow changes → update skill steps
- New tools → add to skill
- Common mistakes → add warnings

### When to Update Hooks

- New secret patterns → `block-secrets.mjs`
- New dangerous commands → `block-dangerous.mjs`
- TDD behavior changes → `tdd-stop.mjs`

---

## Troubleshooting

### Hook Rejected My Edit

Check which hook blocked:
- `block-secrets.mjs`: Use `.env.example` instead
- `block-dangerous.mjs`: Rephrase command

### Tests Keep Failing

1. Read the error message
2. Check if test is correct
3. Check if implementation is correct
4. Skip hook once if docs-only: `touch .cursor/skip-test-loop`

### Agent Ignores Rules

1. Ensure rule has correct `globs`
2. Check `alwaysApply: true` for universal rules
3. Explicitly mention the rule in prompt

### Agent Writes Too Much Code

1. Emphasize "minimum code to pass"
2. Use TDD workflow strictly
3. Request smaller changes

---

## Example Session

```
User: Add support for BD postal codes in generation

Agent: [Reads deshimock-semantic skill]

Let me add BD postal code support following the semantic skill.

1. First, I'll add a failing test:

[Creates test expecting 4-digit BD postcode]

2. Running the test:

$ pnpm test -- src/generators/bd.test.ts

❌ generatePostcode › generates 4-digit BD postcode

3. Now implementing the generator:

[Adds generatePostcode function]

4. Running test again:

$ pnpm test -- src/generators/bd.test.ts

✓ generatePostcode › generates 4-digit BD postcode

5. Adding validator and repair:

[Updates src/locale/bd.ts]

6. Running full test suite:

$ pnpm test

✓ All tests pass

Ready to commit:
$ git add .
$ git commit -m "feat: add BD postal code semantic type"
```

---

## Resources

- `docs/PRD.md` — Product requirements
- `docs/ui.md` — UI specification
- `docs/ARCHITECTURE.md` — System architecture
- `docs/PRODUCTION_PLAN.md` — Production roadmap
- `AGENTS.md` — Project overview
