# Task 08: Bangladesh-Specific Generators

## Status

✅ **Done**

## Goal

Implement deterministic seeded generators for all BD-specific semantic types.

## Context & Relevant Files

- `src/semantics/types.ts` - Semantic types including BD types
- `src/locale/bd.ts` - Existing BD validation
- `src/locale/districts.ts` - Official 64 districts
- `.cursor/skills/deshimock-semantic/SKILL.md` - Generator patterns
- `.cursor/rules/bd-locale.mdc` - BD data formats

## Dependencies

- Task 04 (semantic types) must be complete

## Step-by-Step Scope

1. Create `src/generators/bd-data.ts`:
   - Define BD_NAMES array (50+ Bengali names in Latin script)
   - Define BD_SURNAMES array
   - Define BD_COMPANIES array
   - Define BD_THANAS array (common thanas)
   - Define BD_DIVISIONS (8 divisions)

2. Create `src/generators/bd.ts`:
   ```typescript
   import { DISTRICTS } from '@/locale/districts';
   import { BD_NAMES, BD_SURNAMES, BD_COMPANIES, BD_THANAS, BD_DIVISIONS } from './bd-data';
   
   export function generateBdName(index: number, seed: number): string {
     const nameIdx = (index + seed) % BD_NAMES.length;
     const surnameIdx = (index + seed + 1) % BD_SURNAMES.length;
     return `${BD_NAMES[nameIdx]} ${BD_SURNAMES[surnameIdx]}`;
   }
   
   export function generateBdMobile(index: number, seed: number): string {
     const prefix = ['017', '018', '019'][(index + seed) % 3];
     const number = String(index + seed).padStart(8, '0').slice(-8);
     return prefix + number;
   }
   
   export function generateBdMobileIntl(index: number, seed: number): string {
     return '+880' + generateBdMobile(index, seed).slice(1);
   }
   
   export function generateBdNid(index: number, seed: number): string {
     const lengths = [10, 13, 17];
     const length = lengths[(index + seed) % 3];
     return String(index + seed).padStart(length, '0').slice(-length);
   }
   
   export function generateBdDistrict(index: number, seed: number): string {
     return DISTRICTS[(index + seed) % DISTRICTS.length];
   }
   
   export function generateBdDivision(index: number, seed: number): string {
     return BD_DIVISIONS[(index + seed) % BD_DIVISIONS.length];
   }
   
   export function generateBdThana(index: number, seed: number): string {
     return BD_THANAS[(index + seed) % BD_THANAS.length];
   }
   
   export function generateBdAddress(index: number, seed: number): string {
     const house = (index % 100) + 1;
     const road = ((index + seed) % 20) + 1;
     const thana = generateBdThana(index, seed);
     const district = generateBdDistrict(index, seed);
     return `House ${house}, Road ${road}, ${thana}, ${district}`;
   }
   
   export function generateBdPostcode(index: number, seed: number): string {
     return String(1000 + ((index + seed) % 9000));
   }
   
   export function generateBdEmail(index: number, seed: number): string {
     const name = generateBdName(index, seed).toLowerCase().replace(/\s+/g, '.');
     return `${name}@example.com`;
   }
   
   export function generateBdCompany(index: number, seed: number): string {
     return BD_COMPANIES[(index + seed) % BD_COMPANIES.length];
   }
   ```

3. Write tests in `src/generators/bd.test.ts`:
   - Test each generator produces valid output
   - Test determinism (same index + seed = same value)
   - Test all outputs pass locale validation

## Explicitly Out of Scope

- Do NOT implement generic generators (task 09)
- Do NOT implement seeded Faker (task 10)
- Do NOT create registry (task 11)
- Do NOT modify generation pipeline

## Acceptance Criteria

- [x] All BD semantic types have generators
- [x] Generators are deterministic
- [x] Generated values pass `src/locale/bd.ts` validation
- [x] Tests cover all generators
- [x] Names are culturally appropriate (no Western names)

## Verification Commands

```bash
pnpm test -- src/generators/bd.test.ts
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 08-bd-generators from docs/tasks/.

Goal: Implement deterministic generators for all BD semantic types.

Read:
- .cursor/rules/bd-locale.mdc for BD data formats
- .cursor/skills/deshimock-generator-tests/SKILL.md for test patterns

Create:
1. src/generators/bd-data.ts - static data arrays (names, companies, thanas)
2. src/generators/bd.ts - generator functions for each BD type

Requirements:
- Deterministic: same index + seed = same value
- All outputs pass src/locale/bd.ts validation
- Names: Latin-script Bengali (Fatema Akter, not John Smith)
- Phones: 017/018/019 prefix

Follow deshimock-tdd: write failing tests first.
```
