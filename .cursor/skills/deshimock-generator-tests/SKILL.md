---
name: deshimock-generator-tests
description: Write tests for DeshiMock data generators covering seeded determinism, BD format validity, and FK integrity. Use when adding or modifying generators.
---

# Write Generator Tests

This skill guides writing comprehensive tests for data generators. Tests must verify three properties:

1. **Seeded Determinism** — Same seed + index = same output
2. **BD Format Validity** — Output passes locale validation
3. **FK Integrity** — References point to valid parent keys

## Test File Location

Place tests beside the module:

```
src/generators/bd.ts       # Implementation
src/generators/bd.test.ts  # Tests
```

## Test Structure

```typescript
import { describe, it, expect } from 'vitest';
import { generateXxx } from './bd';
import { isXxx } from '../locale/bd';

describe('generateXxx', () => {
  // 1. Seeded determinism tests
  describe('determinism', () => {
    it('produces same output for same seed and index', () => {
      const seed = 42;
      const result1 = generateXxx(0, seed);
      const result2 = generateXxx(0, seed);
      expect(result1).toBe(result2);
    });

    it('produces different output for different indices', () => {
      const seed = 42;
      const result1 = generateXxx(0, seed);
      const result2 = generateXxx(1, seed);
      expect(result1).not.toBe(result2);
    });

    it('produces different output for different seeds', () => {
      const result1 = generateXxx(0, 42);
      const result2 = generateXxx(0, 99);
      expect(result1).not.toBe(result2);
    });
  });

  // 2. BD format validity tests
  describe('format validity', () => {
    it('passes BD validation', () => {
      const result = generateXxx(0, 42);
      expect(isXxx(result)).toBe(true);
    });

    it('passes validation for multiple indices', () => {
      for (let i = 0; i < 100; i++) {
        const result = generateXxx(i, 42);
        expect(isXxx(result)).toBe(true);
      }
    });
  });

  // 3. Edge cases
  describe('edge cases', () => {
    it('handles index 0', () => {
      expect(() => generateXxx(0, 42)).not.toThrow();
    });

    it('handles large indices', () => {
      const result = generateXxx(10000, 42);
      expect(isXxx(result)).toBe(true);
    });

    it('handles seed 0', () => {
      const result = generateXxx(0, 0);
      expect(isXxx(result)).toBe(true);
    });
  });
});
```

## Specific Generator Tests

### Phone Number Generator

```typescript
import { generateMobile, generateMobileIntl } from './bd';
import { isBdMobile } from '../locale/bd';

describe('generateMobile', () => {
  it('produces 11-digit number', () => {
    const mobile = generateMobile(0, 42);
    expect(mobile).toMatch(/^\d{11}$/);
  });

  it('starts with valid prefix (017, 018, 019)', () => {
    for (let i = 0; i < 30; i++) {
      const mobile = generateMobile(i, 42);
      expect(mobile).toMatch(/^01[789]/);
    }
  });

  it('passes BD mobile validation', () => {
    const mobile = generateMobile(0, 42);
    expect(isBdMobile(mobile)).toBe(true);
  });

  it('is deterministic', () => {
    expect(generateMobile(5, 42)).toBe(generateMobile(5, 42));
  });
});

describe('generateMobileIntl', () => {
  it('includes +880 prefix', () => {
    const mobile = generateMobileIntl(0, 42);
    expect(mobile).toMatch(/^\+880/);
  });

  it('passes BD mobile validation', () => {
    const mobile = generateMobileIntl(0, 42);
    expect(isBdMobile(mobile)).toBe(true);
  });
});
```

### NID Generator

```typescript
import { generateNid } from './bd';
import { isNid } from '../locale/bd';

describe('generateNid', () => {
  it('produces valid length (10, 13, or 17 digits)', () => {
    for (let i = 0; i < 30; i++) {
      const nid = generateNid(i, 42);
      expect([10, 13, 17]).toContain(nid.length);
      expect(nid).toMatch(/^\d+$/);
    }
  });

  it('passes NID validation', () => {
    const nid = generateNid(0, 42);
    expect(isNid(nid)).toBe(true);
  });

  it('is deterministic', () => {
    expect(generateNid(0, 42)).toBe(generateNid(0, 42));
  });
});
```

### Name Generator

```typescript
import { generateName, BD_NAMES } from './bd';
import { isWesternName } from '../locale/bd';

describe('generateName', () => {
  it('returns a BD name from the list', () => {
    const name = generateName(0, 42);
    expect(BD_NAMES).toContain(name);
  });

  it('is not a Western name', () => {
    for (let i = 0; i < BD_NAMES.length; i++) {
      const name = generateName(i, 42);
      expect(isWesternName(name)).toBe(false);
    }
  });

  it('cycles through names deterministically', () => {
    const seen = new Set<string>();
    for (let i = 0; i < BD_NAMES.length; i++) {
      seen.add(generateName(i, 42));
    }
    expect(seen.size).toBe(BD_NAMES.length);
  });

  it('is deterministic', () => {
    expect(generateName(3, 42)).toBe(generateName(3, 42));
  });
});
```

### District Generator

```typescript
import { generateDistrict, DISTRICTS } from './bd';

describe('generateDistrict', () => {
  it('returns a valid district', () => {
    const district = generateDistrict(0, 42);
    expect(DISTRICTS).toContain(district);
  });

  it('cycles through all 64 districts', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 64; i++) {
      seen.add(generateDistrict(i, 42));
    }
    expect(seen.size).toBe(64);
  });

  it('is deterministic', () => {
    expect(generateDistrict(0, 42)).toBe(generateDistrict(0, 42));
  });
});
```

## FK Integrity Tests

Test FK relationships in the generation pipeline:

```typescript
import { describe, it, expect } from 'vitest';
import { generateRun } from './run';
import type { SchemaIr } from '../schema/ir';

describe('FK integrity', () => {
  const schema: SchemaIr = {
    tables: [
      {
        name: 'departments',
        columns: [
          { name: 'id', dataType: 'int', nullable: false, primaryKey: true, references: null },
          { name: 'name', dataType: 'text', nullable: false, primaryKey: false, references: null },
        ]
      },
      {
        name: 'employees',
        columns: [
          { name: 'id', dataType: 'int', nullable: false, primaryKey: true, references: null },
          { name: 'name', dataType: 'text', nullable: false, primaryKey: false, references: null },
          { name: 'dept_id', dataType: 'int', nullable: false, primaryKey: false, 
            references: { table: 'departments', column: 'id' } },
        ]
      }
    ]
  };

  it('assigns valid FK references', async () => {
    const result = await generateRun({
      source: '...', // SQL that produces the schema above
      rowsPerTable: 5,
      callModel: mockModel,
    });

    const deptIds = new Set(result.rows.departments.map(r => r.id));
    
    for (const emp of result.rows.employees) {
      expect(deptIds.has(emp.dept_id)).toBe(true);
    }
  });

  it('generates parents before children', async () => {
    // Verify departments are generated before employees
    const callOrder: string[] = [];
    const result = await generateRun({
      source: '...',
      rowsPerTable: 5,
      callModel: (call) => {
        callOrder.push(call.table);
        return mockModel(call);
      },
    });

    const deptIndex = callOrder.indexOf('departments');
    const empIndex = callOrder.indexOf('employees');
    expect(deptIndex).toBeLessThan(empIndex);
  });

  it('handles circular references gracefully', async () => {
    // Schema with self-reference (e.g., manager_id -> employees.id)
    // Should not throw, should assign valid references
  });
});
```

## Mock Model Helper

```typescript
function mockModel(call: ModelCall): Promise<string> {
  // Return valid JSON with BD data
  const rows = Array.from({ length: call.rows }, (_, i) => ({
    id: i + 1,
    name: 'Fatema Akter',
    mobile: '01712345678',
    district: 'Dhaka',
  }));
  
  return Promise.resolve(JSON.stringify({
    table: call.table,
    rows,
  }));
}
```

## Running Tests

```bash
# Single file
pnpm test -- src/generators/bd.test.ts

# All generator tests
pnpm test -- src/generators/

# With coverage
pnpm test -- --coverage src/generators/
```

## Checklist

For each generator, verify:

- [ ] **Determinism**: Same seed + index = same output
- [ ] **Validity**: Output passes `src/locale/bd.ts` validation
- [ ] **Edge cases**: Index 0, large indices, seed 0
- [ ] **Variety**: Different indices/seeds produce different outputs
- [ ] **FK integrity**: References point to valid parent keys
- [ ] **Coverage**: Tests cover the main function and edge cases
