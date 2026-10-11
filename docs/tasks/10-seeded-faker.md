# Task 10: Seeded Faker Wrapper

## Status

✅ **Done**

## Goal

Create a seeded Faker.js wrapper for consistent, reproducible random data.

## Context & Relevant Files

- `src/generators/bd.ts` - BD generators (task 08)
- `src/generators/generic.ts` - Generic generators (task 09)
- `@faker-js/faker` - Already in dependencies

## Dependencies

- Task 08 (BD generators) should be complete
- Task 09 (generic generators) should be complete

## Step-by-Step Scope

1. Create `src/generators/seeded.ts`:
   ```typescript
   import { Faker, bn_BD, base } from '@faker-js/faker';
   
   export interface SeededFaker {
     seed: number;
     faker: Faker;
     index: number;
     next(): void;
   }
   
   export function createSeededFaker(seed: number): SeededFaker {
     const faker = new Faker({ locale: [bn_BD, base] });
     faker.seed(seed);
     
     return {
       seed,
       faker,
       index: 0,
       next() {
         this.index++;
         faker.seed(seed + this.index);
       }
     };
   }
   
   export function seededChoice<T>(items: readonly T[], index: number, seed: number): T {
     return items[(index + seed) % items.length];
   }
   
   export function seededNumber(min: number, max: number, index: number, seed: number): number {
     return min + ((index + seed) % (max - min + 1));
   }
   ```

2. Update `src/generators/bd.ts`:
   - Use `seededChoice` where appropriate
   - Keep determinism guarantees

3. Write tests in `src/generators/seeded.test.ts`:
   - Test same seed produces same sequence
   - Test different seeds produce different sequences
   - Test `seededChoice` distribution

## Explicitly Out of Scope

- Do NOT create registry yet (task 11)
- Do NOT modify generation pipeline
- Do NOT change existing generator interfaces

## Acceptance Criteria

- [x] Seeded Faker produces reproducible values
- [x] `bn_BD` locale used for Bengali data
- [x] `seededChoice` helper works correctly
- [x] Same seed across runs = identical output
- [x] Tests verify reproducibility

## Verification Commands

```bash
pnpm test -- src/generators/seeded.test.ts
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 10-seeded-faker from docs/tasks/.

Goal: Create seeded Faker wrapper for reproducible data generation.

Create:
1. src/generators/seeded.ts - SeededFaker type and factory
2. Helper functions: seededChoice, seededNumber
3. Use @faker-js/faker with bn_BD locale

Requirements:
- Same seed = same output sequence
- Support incrementing index for row generation
- Keep existing generator interfaces unchanged

Follow deshimock-tdd: write failing tests first.
```
