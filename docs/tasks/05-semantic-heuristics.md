# Task 05: Semantic Heuristic Classification

## Status

✅ **Done**

## Goal

Implement regex-based heuristics to classify columns without LLM calls for common patterns.

## Context & Relevant Files

- `src/semantics/types.ts` - Semantic type definitions (task 04)
- `.cursor/skills/deshimock-semantic/SKILL.md` - Heuristic pattern examples
- `src/locale/bd.ts` - Existing BD column detection

## Dependencies

- Task 04 (semantic types) must be complete

## Step-by-Step Scope

1. Create `src/semantics/heuristics.ts`:
   ```typescript
   import type { Semantic } from './types';
   
   const HEURISTICS: Array<[RegExp, Semantic]> = [
     // Primary keys
     [/^id$/i, 'pk.auto'],
     [/_id$/i, 'fk.reference'],
     
     // BD-specific
     [/(?:^|_)(full_?name|name|employee_?name)(?:$|_)/i, 'bd.name'],
     [/(?:^|_)(mobile|phone|cell|contact)(?:$|_)/i, 'bd.mobile'],
     [/(?:^|_)(nid|national_?id)(?:$|_)/i, 'bd.nid'],
     [/(?:^|_)(district|zila)(?:$|_)/i, 'bd.district'],
     [/(?:^|_)(division|bibhag)(?:$|_)/i, 'bd.division'],
     [/(?:^|_)(thana|upazila)(?:$|_)/i, 'bd.thana'],
     [/(?:^|_)(address|addr)(?:$|_)/i, 'bd.address'],
     [/(?:^|_)(postcode|postal_?code|zip)(?:$|_)/i, 'bd.postcode'],
     
     // Currency
     [/(?:^|_)(amount|price|cost|total)(?:$|_)/i, 'bdt.amount'],
     [/(?:^|_)(salary|wage|income)(?:$|_)/i, 'bdt.salary'],
     
     // Generic
     [/(?:^|_)(email|e_?mail)(?:$|_)/i, 'generic.email'],
     [/(?:^|_)(url|website|link)(?:$|_)/i, 'generic.url'],
     [/(?:^|_)(created_?at|updated_?at|timestamp)(?:$|_)/i, 'generic.timestamp'],
     [/(?:^|_)(date|dob|birth_?date)(?:$|_)/i, 'generic.date'],
     [/(?:^|_)(is_|has_|can_)/i, 'generic.bool'],
     [/(?:^|_)(uuid|guid)(?:$|_)/i, 'generic.uuid'],
   ];
   
   export function classifyByHeuristic(column: string): Semantic | null {
     for (const [pattern, semantic] of HEURISTICS) {
       if (pattern.test(column)) return semantic;
     }
     return null;
   }
   
   export function classifyByType(dataType: string): Semantic | null {
     const t = dataType.toLowerCase();
     if (t.includes('int')) return 'generic.int';
     if (t.includes('bool')) return 'generic.bool';
     if (t.includes('uuid')) return 'generic.uuid';
     if (t.includes('timestamp')) return 'generic.timestamp';
     if (t.includes('date')) return 'generic.date';
     if (t.includes('decimal') || t.includes('numeric') || t.includes('float')) return 'generic.float';
     if (t.includes('text') || t.includes('varchar')) return 'generic.text';
     return null;
   }
   ```

2. Create `src/semantics/classify-heuristic.ts`:
   - Combine column name and type heuristics
   - Return full classification for a schema
   - Mark unclassified columns for LLM fallback

3. Write comprehensive tests in `src/semantics/heuristics.test.ts`:
   - Test each BD column pattern
   - Test generic patterns
   - Test type-based fallbacks
   - Test edge cases (underscores, case variations)

## Explicitly Out of Scope

- Do NOT implement LLM classification (task 06)
- Do NOT implement caching (task 07)
- Do NOT call external APIs
- Do NOT modify existing code

## Acceptance Criteria

- [x] 80%+ of common BD columns classified correctly
- [x] Type-based fallback works
- [x] Returns null for unrecognized patterns
- [x] Tests cover all heuristic patterns
- [x] No false positives on edge cases

## Verification Commands

```bash
pnpm test -- src/semantics/heuristics.test.ts
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 05-semantic-heuristics from docs/tasks/.

Goal: Implement regex-based heuristics for column classification.

Read .cursor/skills/deshimock-semantic/SKILL.md for pattern examples.

Create:
1. src/semantics/heuristics.ts - regex patterns and classifyByHeuristic
2. src/semantics/classify-heuristic.ts - full schema classification
3. Tests covering all patterns

Focus on BD-specific patterns:
- name, mobile, nid, district, division, thana, address, postcode
- salary, amount (BDT)
- Primary keys (id) and foreign keys (*_id)

Follow deshimock-tdd: write failing tests first.
```
