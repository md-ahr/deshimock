# Task 01: Gemini API provider

## Status

✅ **Done**

## Goal

Use Google Gemini API with a billing-enabled project for server-side LLM calls.

## Context & Relevant Files

- `src/gemini/client.ts` — Gemini client
- `src/llm/` — provider abstraction
- `src/config/limits.ts` — Model config
- `src/config/env.ts` — Environment validation
- `.env.example` — Documented env vars
- `docs/ARCHITECTURE.md` — ADR-002 documents this decision

## Dependencies

None - this is the first task.

## Step-by-Step Scope

1. Create `src/llm/gemini-client.ts`:
   - Use `@google/genai` SDK
   - Export `generateContent(input: { prompt: string; schema: ZodSchema }): Promise<T>`
   - Temperature 0, max tokens 2048
   - Timeout 10 seconds
   - One retry on 429/503 with `Retry-After` respect

2. Update `src/config/env.ts`:
   - Add `GEMINI_API_KEY` as required

3. Update `src/config/limits.ts`:
   - Change model to `gemini-2.0-flash-lite`
   - Keep other limits unchanged

4. Update `.env.example`:
   - Document `GEMINI_API_KEY`
   - Add comment: billing-enabled Google Cloud project required

5. Write tests in `src/llm/gemini-client.test.ts`:
   - Mock fetch for response validation
   - Test retry on 429
   - Test timeout handling

## Explicitly Out of Scope

- Do NOT update the generation pipeline yet (task 12)
- Do NOT add provider abstraction yet (task 03)
- Do NOT change row generation logic
- Do NOT add semantic classification

## Acceptance Criteria

- [x] `GEMINI_API_KEY` required in env validation
- [x] Gemini client passes unit tests
- [x] All existing tests pass

## Verification Commands

```bash
pnpm test -- src/llm/gemini-client.test.ts
pnpm test -- src/config/env.test.ts
pnpm test
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 01-gemini-provider from docs/tasks/.

Follow the deshimock-tdd skill: write failing test first, then minimal implementation.

Key constraints:
- Use @google/genai SDK
- Temperature 0, max tokens 2048, timeout 10s
- One retry on 429/503

Read docs/ARCHITECTURE.md ADR-002 for context.
Do NOT update the generation pipeline or add provider abstraction yet.
```
