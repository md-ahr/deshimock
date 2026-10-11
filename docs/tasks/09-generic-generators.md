# Task 09: Generic Type Generators

## Status

✅ **Done**

## Goal

Implement deterministic seeded generators for generic semantic types.

## Context & Relevant Files

- `src/semantics/types.ts` - Semantic types including generic types
- `src/generators/bd.ts` - BD generators (task 08)

## Dependencies

- Task 04 (semantic types) must be complete
- Task 08 (BD generators) should be complete

## Step-by-Step Scope

1. Create `src/generators/generic.ts`:
   ```typescript
   export function generateGenericText(index: number, seed: number): string {
     const words = ['Lorem', 'ipsum', 'dolor', 'sit', 'amet'];
     const wordCount = ((index + seed) % 5) + 3;
     return Array.from({ length: wordCount }, (_, i) => 
       words[(index + seed + i) % words.length]
     ).join(' ');
   }
   
   export function generateGenericInt(index: number, seed: number): number {
     return (index + seed) % 1000000;
   }
   
   export function generateGenericFloat(index: number, seed: number): number {
     return ((index + seed) % 100000) / 100;
   }
   
   export function generateGenericBool(index: number, seed: number): boolean {
     return (index + seed) % 2 === 0;
   }
   
   export function generateGenericUuid(index: number, seed: number): string {
     // Deterministic UUID-like string based on index and seed
     const hex = (n: number) => n.toString(16).padStart(8, '0');
     return `${hex(index)}-${hex(seed).slice(0,4)}-4${hex(seed).slice(4,7)}-8${hex(index + seed).slice(0,3)}-${hex(index * seed).slice(0,12)}`;
   }
   
   export function generateGenericTimestamp(index: number, seed: number): string {
     const base = new Date('2024-01-01T00:00:00.000Z');
     base.setHours(base.getHours() + index + seed);
     return base.toISOString();
   }
   
   export function generateGenericDate(index: number, seed: number): string {
     const ts = generateGenericTimestamp(index, seed);
     return ts.split('T')[0];
   }
   
   export function generateGenericEmail(index: number, seed: number): string {
     return `user${index + seed}@example.com`;
   }
   
   export function generateGenericUrl(index: number, seed: number): string {
     return `https://example.com/page/${index + seed}`;
   }
   ```

2. Create `src/generators/currency.ts`:
   ```typescript
   export function generateBdtAmount(index: number, seed: number): number {
     // Realistic BDT amounts: 100 to 100000
     return ((index + seed) % 1000) * 100 + 100;
   }
   
   export function generateBdtSalary(index: number, seed: number): number {
     // Monthly salary ranges: 20000 to 200000
     const tiers = [20000, 35000, 50000, 75000, 100000, 150000, 200000];
     return tiers[(index + seed) % tiers.length];
   }
   ```

3. Write tests in `src/generators/generic.test.ts`:
   - Test each generator type
   - Test determinism
   - Test output format validity

## Explicitly Out of Scope

- Do NOT implement seeded Faker wrapper (task 10)
- Do NOT create registry (task 11)
- Do NOT modify generation pipeline
- Do NOT add BD-specific logic here

## Acceptance Criteria

- [x] All generic semantic types have generators
- [x] Generators are deterministic
- [x] UUID format is valid-looking
- [x] Timestamps are valid ISO format
- [x] Tests cover all generators

## Verification Commands

```bash
pnpm test -- src/generators/generic.test.ts
pnpm test -- src/generators/currency.test.ts
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 09-generic-generators from docs/tasks/.

Goal: Implement deterministic generators for generic semantic types.

Create:
1. src/generators/generic.ts - generators for text, int, float, bool, uuid, timestamp, date, email, url
2. src/generators/currency.ts - BDT amount and salary generators

Requirements:
- Deterministic: same index + seed = same value
- Valid formats (ISO timestamps, valid-looking UUIDs)
- BDT amounts in realistic ranges

Follow deshimock-tdd: write failing tests first.
```
