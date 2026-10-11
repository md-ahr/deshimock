# Task 04: Define Semantic Type Enum

## Status

✅ **Done**

## Goal

Define the closed set of semantic types that columns can be classified into.

## Context & Relevant Files

- `docs/ARCHITECTURE.md` - Semantic classification architecture
- `.cursor/rules/llm.mdc` - Shows the SEMANTICS enum
- `.cursor/skills/deshimock-semantic/SKILL.md` - Adding semantic types
- `src/locale/bd.ts` - BD data types to support

## Dependencies

- Task 03 (LLM abstraction) must be complete

## Step-by-Step Scope

1. Create `src/semantics/types.ts`:
   ```typescript
   export const SEMANTICS = [
     // Bangladesh-specific
     'bd.name',           // Latin-script Bengali name
     'bd.name_bn',        // Bengali script name
     'bd.mobile',         // 11-digit 017/018/019
     'bd.mobile_intl',    // +880 format
     'bd.nid',            // 10/13/17 digit NID
     'bd.district',       // One of 64 districts
     'bd.division',       // One of 8 divisions
     'bd.thana',          // Thana/upazila name
     'bd.address',        // Full BD address
     'bd.postcode',       // 4-digit postal code
     'bd.email',          // Email with BD-style name
     'bd.company',        // BD company name
     
     // Currency
     'bdt.amount',        // BDT amount (integer)
     'bdt.salary',        // Monthly salary range
     
     // Generic types
     'generic.text',      // Free text
     'generic.int',       // Integer
     'generic.float',     // Decimal number
     'generic.bool',      // Boolean
     'generic.uuid',      // UUID v4
     'generic.timestamp', // ISO timestamp
     'generic.date',      // Date only
     'generic.email',     // Generic email
     'generic.url',       // URL
     
     // Special
     'fk.reference',      // Foreign key (assigned by code)
     'pk.auto',           // Primary key (assigned by code)
   ] as const;
   
   export type Semantic = typeof SEMANTICS[number];
   ```

2. Create `src/semantics/index.ts`:
   - Export types
   - Export `isSemantic(value: string): value is Semantic`

3. Create Zod schema in `src/semantics/schema.ts`:
   ```typescript
   import { z } from 'zod';
   import { SEMANTICS } from './types';
   
   export const SemanticSchema = z.enum(SEMANTICS);
   export const ClassificationSchema = z.object({
     mappings: z.record(z.string(), SemanticSchema)
   });
   ```

4. Write tests in `src/semantics/types.test.ts`:
   - Test `isSemantic` with valid values
   - Test `isSemantic` with invalid values
   - Test Zod schema validation

## Explicitly Out of Scope

- Do NOT implement heuristics yet (task 05)
- Do NOT implement LLM classification yet (task 06)
- Do NOT implement generators yet (tasks 08-10)
- Do NOT modify any existing code

## Acceptance Criteria

- [x] All semantic types defined in `SEMANTICS` array
- [x] Type guard function works correctly
- [x] Zod schemas validate correctly
- [x] Tests cover all semantic types
- [x] TypeScript strict mode passes

## Verification Commands

```bash
pnpm test -- src/semantics/
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 04-semantic-types from docs/tasks/.

Goal: Define the closed semantic type enum for column classification.

Read:
- .cursor/rules/llm.mdc for the SEMANTICS list
- .cursor/skills/deshimock-semantic/SKILL.md for guidance

Create:
1. src/semantics/types.ts - SEMANTICS const and Semantic type
2. src/semantics/index.ts - exports
3. src/semantics/schema.ts - Zod validation schemas

Include all BD-specific types, generic types, and special types (pk/fk).

Follow deshimock-tdd: write tests first.
```
