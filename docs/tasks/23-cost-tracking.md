# Task 23: LLM Cost Tracking

## Status

✅ **Done**

## Goal

Track LLM token usage and cost per generation run.

## Context & Relevant Files

- `src/llm/gemini-client.ts` - LLM client
- `docs/PRODUCTION_PLAN.md` - Phase 4.3
- `supabase/migrations/` - Database schema

## Dependencies

- Task 22 (Sentry) should be complete

## Step-by-Step Scope

1. Create `supabase/migrations/0006_cost_tracking.sql`:
   ```sql
   ALTER TABLE generation_history
     ADD COLUMN prompt_tokens INT,
     ADD COLUMN completion_tokens INT,
     ADD COLUMN cost_usd NUMERIC(10, 6);
   ```

2. Create `src/monitoring/cost.ts`:
   ```typescript
   export interface TokenUsage {
     promptTokens: number;
     completionTokens: number;
   }
   
   const GEMINI_PRICING = {
     'gemini-2.0-flash-lite': {
       promptPer1k: 0.000075,
       completionPer1k: 0.0003,
     },
   };
   
   export function calculateCost(
     model: string,
     usage: TokenUsage
   ): number {
     const pricing = GEMINI_PRICING[model as keyof typeof GEMINI_PRICING];
     if (!pricing) return 0;
     
     return (
       (usage.promptTokens / 1000) * pricing.promptPer1k +
       (usage.completionTokens / 1000) * pricing.completionPer1k
     );
   }
   ```

3. Update `src/llm/gemini-client.ts`:
   - Capture `usage` from response
   - Return token counts with result

4. Update `app/api/generate/route.ts`:
   - Store token counts and cost in history
   - Track cumulative cost per user

5. Create admin endpoint `app/api/admin/costs/route.ts`:
   - Sum costs by day/user
   - Protected by admin check

## Explicitly Out of Scope

- Do NOT add real-time cost alerts
- Do NOT add billing integration
- Do NOT expose costs to users

## Acceptance Criteria

- [ ] Token counts captured from LLM response
- [ ] Cost calculated per run
- [ ] Migration adds columns
- [ ] Admin can query costs

## Verification Commands

```bash
pnpm test -- src/monitoring/cost.test.ts
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 23-cost-tracking from docs/tasks/.

Goal: Track LLM token usage and cost per run.

Create:
1. supabase/migrations/0006_cost_tracking.sql
2. src/monitoring/cost.ts - cost calculation
3. Update src/llm/gemini-client.ts - capture usage
4. app/api/admin/costs/route.ts - admin query

Use Gemini pricing:
- Prompt: $0.000075/1k tokens
- Completion: $0.0003/1k tokens

Follow deshimock-migration skill for migration.
Follow deshimock-tdd: write tests first.
```
