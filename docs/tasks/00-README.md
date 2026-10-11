# DeshiMock Production Tasks

This directory contains self-contained tasks for taking DeshiMock to production. Each task is sized for a single Cursor agent session (~400 lines changed, single PR).

## Completion Status

| Task | Name | Status |
|------|------|--------|
| 01 | gemini-provider | ✅ Done |
| 02 | privacy-terms | ✅ Done |
| 03 | llm-abstraction | ✅ Done |
| 04 | semantic-types | ✅ Done |
| 05 | semantic-heuristics | ✅ Done |
| 06 | semantic-llm-classify | ✅ Done |
| 07 | semantic-cache | ✅ Done |
| 08 | bd-generators | ✅ Done |
| 09 | generic-generators | ✅ Done |
| 10 | seeded-faker | ✅ Done |
| 11 | generator-registry | ✅ Done |
| 12 | hybrid-pipeline | ✅ Done |
| 13 | dhaka-timezone | ✅ Done |
| 14 | per-user-quota | ✅ Done |
| 15 | rate-limiting | ✅ Done |
| 16 | turnstile | ✅ Done |
| 17 | secrets-audit | ✅ Done |
| 18 | input-validation | ✅ Done |
| 19 | prompt-injection | ✅ Done |
| 20 | sql-execution-guard | ✅ Done |
| 21 | posthog-analytics | ✅ Done |
| 22 | sentry-errors | ✅ Done |
| 23 | cost-tracking | ✅ Done |
| 24 | structured-logging | ✅ Done |
| 25 | e2e-playwright | ✅ Done |
| 26 | preview-deploys | ✅ Done |
| 27 | migration-workflow | ✅ Done |
| 28 | workers-limits | ✅ Done |
| 29 | semantic-caching | ✅ Done |
| 30 | manual-bkash | 🔒 v2 — out of scope |
| 31 | sslcommerz | 🔒 v2 — out of scope |
| 32 | paddle | 🔒 v2 — out of scope |
| 33 | launch-checklist | ✅ Done |

**Next up:** Launch sign-off via [LAUNCH_CHECKLIST.md](../LAUNCH_CHECKLIST.md) (operator items).

Payments (30–32) are locked for v2. Do not implement them for the current launch. Free-tier quotas ship without checkout.

---

## Quick Start

1. Pick the next available task from the execution order below
2. Copy the agent prompt from the task file into Cursor
3. Complete the task, verify with the acceptance criteria
4. Create PR and move to the next task

---

## Dependency Graph

```mermaid
graph TD
    subgraph "Phase 0: Compliance"
        T01[01-gemini-provider]
        T02[02-privacy-terms]
    end

    subgraph "Phase 1: Hybrid Architecture"
        T03[03-llm-abstraction]
        T04[04-semantic-types]
        T05[05-semantic-heuristics]
        T06[06-semantic-llm-classify]
        T07[07-semantic-cache]
        T08[08-bd-generators]
        T09[09-generic-generators]
        T10[10-seeded-faker]
        T11[11-generator-registry]
        T12[12-hybrid-pipeline]
    end

    subgraph "Phase 2: Quotas"
        T13[13-dhaka-timezone]
        T14[14-per-user-quota]
        T15[15-rate-limiting]
        T16[16-turnstile]
    end

    subgraph "Phase 3: Security"
        T17[17-secrets-audit]
        T18[18-input-validation]
        T19[19-prompt-injection]
        T20[20-sql-execution-guard]
    end

    subgraph "Phase 4: Observability"
        T21[21-posthog-analytics]
        T22[22-sentry-errors]
        T23[23-cost-tracking]
        T24[24-structured-logging]
    end

    subgraph "Phase 5: Testing/CI"
        T25[25-e2e-playwright]
        T26[26-preview-deploys]
        T27[27-migration-workflow]
    end

    subgraph "Phase 6: Performance"
        T28[28-workers-limits]
        T29[29-semantic-caching]
    end

    subgraph "Phase 7: Payments (v2, out of scope)"
        T30[30-manual-bkash]
        T31[31-sslcommerz]
        T32[32-paddle]
    end

    subgraph "Phase 8: Launch"
        T33[33-launch-checklist]
    end

    %% Dependencies
    T01 --> T03
    T03 --> T04
    T04 --> T05
    T04 --> T06
    T05 --> T07
    T06 --> T07
    T07 --> T11
    T08 --> T11
    T09 --> T11
    T10 --> T11
    T11 --> T12

    T12 --> T13
    T13 --> T14
    T14 --> T15
    T15 --> T16

    T12 --> T17
    T17 --> T18
    T18 --> T19
    T19 --> T20

    T12 --> T21
    T21 --> T22
    T22 --> T23
    T23 --> T24

    T20 --> T25
    T24 --> T25
    T25 --> T26
    T26 --> T27

    T16 --> T28
    T27 --> T28
    T28 --> T29

    T14 --> T30
    T30 --> T31
    T31 --> T32

    T29 --> T33
```

---

## Phase Grouping

| Phase | Tasks | Focus | Parallelizable? |
|-------|-------|-------|-----------------|
| 0 | 01-02 | Compliance blockers | Yes |
| 1 | 03-12 | Hybrid architecture | Partial (04-05 can run in parallel) |
| 2 | 13-16 | Quotas and rate limiting | Sequential |
| 3 | 17-20 | Security hardening | Sequential |
| 4 | 21-24 | Observability | Sequential |
| 5 | 25-27 | Testing and CI/CD | Sequential |
| 6 | 28-29 | Performance optimization | Sequential |
| 7 | 30-32 | Payment integration | Locked for v2 — out of scope |
| 8 | 33 | Launch | Final (does not wait on 30–32) |

---

## Execution Order

### Critical Path (must be sequential)

1. **01-gemini-provider** - Replace Z.ai GLM with Gemini API
2. **02-privacy-terms** - Add legal pages (can run parallel with 01)
3. **03-llm-abstraction** - Provider interface
4. **04-semantic-types** - Define semantic enum
5. **05-semantic-heuristics** - Regex fallback patterns
6. **06-semantic-llm-classify** - LLM classification
7. **07-semantic-cache** - Schema hash caching
8. **08-bd-generators** - BD-specific generators
9. **09-generic-generators** - Generic data generators
10. **10-seeded-faker** - Seeded Faker wrapper
11. **11-generator-registry** - Registry mapping
12. **12-hybrid-pipeline** - Integrate into run.ts

### Post-Hybrid (can start after 12)

13. **13-dhaka-timezone** - Asia/Dhaka quota reset
14. **14-per-user-quota** - Per-user quotas
15. **15-rate-limiting** - Request rate limits
16. **16-turnstile** - Bot protection

### Security Track (can start after 12)

17. **17-secrets-audit** - Secrets verification
18. **18-input-validation** - Input hardening
19. **19-prompt-injection** - Injection protection
20. **20-sql-execution-guard** - ESLint rule

### Observability Track (can start after 12)

21. **21-posthog-analytics** - Usage analytics
22. **22-sentry-errors** - Error tracking
23. **23-cost-tracking** - LLM cost tracking
24. **24-structured-logging** - JSON logging

### Testing Track (requires 20, 24)

25. **25-e2e-playwright** - E2E tests
26. **26-preview-deploys** - PR preview deploys
27. **27-migration-workflow** - Migration safety

### Performance (requires 16, 27)

28. **28-workers-limits** - Cloudflare optimization
29. **29-semantic-caching** - KV caching

### Payments — locked for v2 (out of scope)

Do not start these for the current launch. They stay sequenced for v2, after task 14.

30. **30-manual-bkash** - Manual payment flow
31. **31-sslcommerz** - SSLCommerz integration
32. **32-paddle** - Paddle for international

### Launch (requires 29)

33. **33-launch-checklist** - Final verification

---

## Parallel Tracks

After completing Phase 1 (tasks 01-12), these tracks can run in parallel:

```
Track A: Quotas (13-16)
Track B: Security (17-20)
Track C: Observability (21-24)
```

Merge at task 25 (E2E tests).

---

## Task File Format

Each task file includes:

1. **Goal** - One-sentence objective
2. **Context & Relevant Files** - What to read first
3. **Dependencies** - Which tasks must be done first
4. **Step-by-Step Scope** - Numbered implementation steps
5. **Explicitly Out of Scope** - What NOT to do
6. **Acceptance Criteria** - How to verify completion
7. **Verification Commands** - Shell commands to run
8. **Agent Prompt** - Ready-to-paste Cursor prompt

---

## Rules and Skills Reference

| Topic | Rule/Skill |
|-------|------------|
| TDD workflow | `.cursor/skills/deshimock-tdd/SKILL.md` |
| LLM integration | `.cursor/rules/llm.mdc` |
| BD locale data | `.cursor/rules/bd-locale.mdc` |
| Semantic types | `.cursor/skills/deshimock-semantic/SKILL.md` |
| Generator tests | `.cursor/skills/deshimock-generator-tests/SKILL.md` |
| UI screens | `.cursor/skills/deshimock-ui/SKILL.md` |
| Supabase | `.cursor/skills/deshimock-supabase/SKILL.md` |
| Deployment | `.cursor/skills/deshimock-deploy/SKILL.md` |
| Migrations | `.cursor/skills/deshimock-migration/SKILL.md` |
| Security | `.cursor/rules/security.mdc` |
| Testing | `.cursor/rules/testing.mdc` |
| Cloudflare | `.cursor/rules/cloudflare.mdc` |
