# Task 11: Generator Registry

## Status

✅ **Done**

## Goal

Create a registry that maps semantic types to their generator functions.

## Context & Relevant Files

- `src/semantics/types.ts` - Semantic types
- `src/generators/bd.ts` - BD generators (task 08)
- `src/generators/generic.ts` - Generic generators (task 09)
- `src/generators/currency.ts` - Currency generators (task 09)

## Dependencies

- Task 08 (BD generators) must be complete
- Task 09 (generic generators) must be complete
- Task 10 (seeded Faker) must be complete

## Step-by-Step Scope

1. Create `src/generators/types.ts`:
   ```typescript
   export type Cell = string | number | boolean | null;
   
   export type Generator = (index: number, seed: number) => Cell;
   
   export type NullableGenerator = (
     index: number,
     seed: number,
     nullable: boolean
   ) => Cell;
   ```

2. Create `src/generators/registry.ts`:
   ```typescript
   import type { Semantic } from '@/semantics/types';
   import type { Generator } from './types';
   import * as bd from './bd';
   import * as generic from './generic';
   import * as currency from './currency';
   
   export const generators: Record<Semantic, Generator> = {
     // BD-specific
     'bd.name': bd.generateBdName,
     'bd.name_bn': bd.generateBdName, // TODO: Bengali script
     'bd.mobile': bd.generateBdMobile,
     'bd.mobile_intl': bd.generateBdMobileIntl,
     'bd.nid': bd.generateBdNid,
     'bd.district': bd.generateBdDistrict,
     'bd.division': bd.generateBdDivision,
     'bd.thana': bd.generateBdThana,
     'bd.address': bd.generateBdAddress,
     'bd.postcode': bd.generateBdPostcode,
     'bd.email': bd.generateBdEmail,
     'bd.company': bd.generateBdCompany,
     
     // Currency
     'bdt.amount': currency.generateBdtAmount,
     'bdt.salary': currency.generateBdtSalary,
     
     // Generic
     'generic.text': generic.generateGenericText,
     'generic.int': generic.generateGenericInt,
     'generic.float': generic.generateGenericFloat,
     'generic.bool': generic.generateGenericBool,
     'generic.uuid': generic.generateGenericUuid,
     'generic.timestamp': generic.generateGenericTimestamp,
     'generic.date': generic.generateGenericDate,
     'generic.email': generic.generateGenericEmail,
     'generic.url': generic.generateGenericUrl,
     
     // Special - handled by code, not generators
     'fk.reference': () => { throw new Error('FK handled by relations/keys.ts'); },
     'pk.auto': () => { throw new Error('PK handled by relations/keys.ts'); },
   };
   
   export function getGenerator(semantic: Semantic): Generator {
     const gen = generators[semantic];
     if (!gen) throw new Error(`No generator for semantic: ${semantic}`);
     return gen;
   }
   ```

3. Create `src/generators/generate-row.ts`:
   ```typescript
   import type { ColumnIr } from '@/schema/ir';
   import type { Semantic } from '@/semantics/types';
   import type { Cell } from './types';
   import { getGenerator } from './registry';
   
   export function generateCell(
     column: ColumnIr,
     semantic: Semantic,
     index: number,
     seed: number
   ): Cell {
     // PK/FK handled elsewhere
     if (semantic === 'pk.auto' || semantic === 'fk.reference') {
       return null; // Placeholder, assigned by keys.ts
     }
     
     // Nullable columns have chance of null
     if (column.nullable && (index + seed) % 10 === 0) {
       return null;
     }
     
     return getGenerator(semantic)(index, seed);
   }
   ```

4. Write tests in `src/generators/registry.test.ts`:
   - Test all semantics have generators
   - Test getGenerator returns correct function
   - Test FK/PK throw errors

## Explicitly Out of Scope

- Do NOT modify generation pipeline (task 12)
- Do NOT implement FK assignment
- Do NOT add caching logic

## Acceptance Criteria

- [x] All semantic types mapped to generators
- [x] `getGenerator` returns correct function
- [x] FK/PK semantics throw appropriate errors
- [x] `generateCell` handles nullability
- [x] Tests verify all mappings

## Verification Commands

```bash
pnpm test -- src/generators/registry.test.ts
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 11-generator-registry from docs/tasks/.

Goal: Create registry mapping semantic types to generator functions.

Create:
1. src/generators/types.ts - Cell, Generator types
2. src/generators/registry.ts - semantic → generator mapping
3. src/generators/generate-row.ts - cell generation with nullability

Requirements:
- Every semantic type has a generator
- FK/PK throw errors (handled by relations/keys.ts)
- Nullable columns have ~10% null rate

Follow deshimock-tdd: write failing tests first.
```
