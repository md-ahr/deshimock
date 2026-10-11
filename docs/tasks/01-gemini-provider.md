# Task 01: Replace Z.ai GLM with Gemini API

## Status

✅ **Done**

## Goal

Switch from Z.ai GLM Coding Plan key (violates terms) to Google Gemini API with billing-enabled project.

## Context & Relevant Files

- `src/glm/client.ts` - Current LLM client (rename to `src/llm/`)
- `src/config/limits.ts` - Model config
- `src/config/env.ts` - Environment validation
- `.env.example` - Documented env vars
- `docs/ARCHITECTURE.md` - ADR-002 documents this decision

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
   - Remove `GLM_API_KEY`, `GLM_BASE_URL`, `GLM_MODEL`

3. Update `src/config/limits.ts`:
   - Change model to `gemini-2.0-flash-lite`
   - Keep other limits unchanged

4. Update `.env.example`:
   - Replace GLM vars with `GEMINI_API_KEY`
   - Add comment: billing-enabled Google Cloud project required

5. Write tests in `src/llm/gemini-client.test.ts`:
   - Mock fetch for response validation
   - Test retry on 429
   - Test timeout handling

6. Delete `src/glm/` directory

## Explicitly Out of Scope

- Do NOT update the generation pipeline yet (task 12)
- Do NOT add provider abstraction yet (task 03)
- Do NOT change row generation logic
- Do NOT add semantic classification

## Acceptance Criteria

- [x] `GEMINI_API_KEY` required in env validation
- [x] Old GLM env vars removed
- [x] Gemini client passes unit tests
- [x] `src/glm/` directory deleted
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

Goal: Replace Z.ai GLM with Gemini API.

Follow the deshimock-tdd skill: write failing test first, then minimal implementation.

Key constraints:
- Use @google/genai SDK
- Temperature 0, max tokens 2048, timeout 10s
- One retry on 429/503
- Delete src/glm/ when done

Read docs/ARCHITECTURE.md ADR-002 for context.
Do NOT update the generation pipeline or add provider abstraction yet.
```
