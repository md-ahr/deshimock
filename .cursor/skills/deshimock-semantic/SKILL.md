---
name: deshimock-semantic
description: Add a new data semantic type and generator to DeshiMock. Use when adding support for new BD data types like bank accounts, postal codes, or custom business fields.
---

# Add a Data Semantic/Generator

This skill guides adding a new semantic type (e.g., `bd.bank_account`) and its deterministic generator.

## Prerequisites

- Understand the semantic classification system (see `docs/ARCHITECTURE.md`)
- Know the data format requirements (validation rules, realistic values)

## Steps

### 1. Define the Semantic Type

Add to `src/semantics/types.ts`:

```typescript
export const SEMANTICS = [
  // ... existing types
  'bd.bank_account',  // NEW
] as const;

export type Semantic = typeof SEMANTICS[number];
```

### 2. Add Heuristic Pattern

Add regex pattern to `src/semantics/heuristics.ts`:

```typescript
const HEURISTICS: Record<RegExp, Semantic> = {
  // ... existing patterns
  /(?:^|_)(bank_account|account_no|acct)(?:$|_)/i: 'bd.bank_account',
};

export function classifyByHeuristic(columnName: string): Semantic | null {
  for (const [pattern, semantic] of Object.entries(HEURISTICS)) {
    if (new RegExp(pattern).test(columnName)) return semantic;
  }
  return null;
}
```

### 3. Create Generator

Add to `src/generators/bd.ts`:

```typescript
const BD_BANKS = ['DBBL', 'BRAC', 'EBL', 'City', 'UCB'] as const;

export function generateBankAccount(index: number, seed: number): string {
  const bank = BD_BANKS[(index + seed) % BD_BANKS.length];
  const accountNo = String(1000000000 + index).padStart(13, '0');
  return accountNo;
}
```

### 4. Register in Generator Registry

Add to `src/generators/registry.ts`:

```typescript
import { generateBankAccount } from './bd';

export const generators: Record<Semantic, Generator> = {
  // ... existing generators
  'bd.bank_account': generateBankAccount,
};
```

### 5. Add Validator (Optional)

If validation is needed, add to `src/locale/bd.ts`:

```typescript
const bankAccountPattern = /^\d{13}$/;

export function isBdBankAccount(value: string): boolean {
  return bankAccountPattern.test(value);
}
```

### 6. Add Repair Function

Update `repairColumn` in `src/locale/bd.ts`:

```typescript
function isBankAccountColumn(column: string): boolean {
  return /(?:^|_)(bank_account|account_no|acct)(?:$|_)/.test(column);
}

export function repairColumn(column: ColumnIr, value: Cell): Cell {
  // ... existing repairs
  if (isBankAccountColumn(col)) {
    return isBdBankAccount(String(value)) ? value : '1234567890123';
  }
  // ...
}
```

### 7. Write Tests

Create `src/generators/bd.test.ts` or add to existing:

```typescript
import { describe, it, expect } from 'vitest';
import { generateBankAccount } from './bd';
import { isBdBankAccount } from '../locale/bd';

describe('generateBankAccount', () => {
  it('generates 13-digit account number', () => {
    const account = generateBankAccount(0, 42);
    expect(account).toMatch(/^\d{13}$/);
  });

  it('passes validation', () => {
    const account = generateBankAccount(5, 42);
    expect(isBdBankAccount(account)).toBe(true);
  });

  it('is deterministic with same seed', () => {
    expect(generateBankAccount(0, 42)).toBe(generateBankAccount(0, 42));
  });
});
```

### 8. Run Tests

```bash
pnpm test -- src/generators/bd.test.ts
pnpm test -- src/locale/bd.test.ts
pnpm test
```

## Checklist

- [ ] Semantic type added to `types.ts`
- [ ] Heuristic pattern recognizes common column names
- [ ] Generator produces valid, realistic values
- [ ] Generator is deterministic (same index + seed = same value)
- [ ] Repair function catches invalid values from LLM
- [ ] Tests cover generation, validation, and repair
- [ ] All tests pass
