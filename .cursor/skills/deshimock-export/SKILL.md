---
name: deshimock-export
description: Add a new export format to DeshiMock. Use when adding output formats like Laravel seeder, Prisma seed, YAML, or Excel.
---

# Add an Export Format

This skill guides adding a new export format (e.g., Laravel `DatabaseSeeder.php`).

## Prerequisites

- Understand the export pipeline (`src/export/format.ts`)
- Know the target format's syntax and conventions

## Steps

### 1. Create Formatter Function

Add to `src/export/format.ts` or create new file:

```typescript
// src/export/laravel.ts
import type { RowSet, SchemaIr } from '../schema/ir';

export function toLaravelSeeder(ir: SchemaIr, rows: RowSet): string {
  const imports = `<?php

namespace Database\\Seeders;

use Illuminate\\Database\\Seeder;
use Illuminate\\Support\\Facades\\DB;

class DeshiMockSeeder extends Seeder
{
    public function run(): void
    {`;

  const inserts: string[] = [];
  
  for (const table of ir.tables) {
    const tableRows = rows[table.name] ?? [];
    if (tableRows.length === 0) continue;
    
    inserts.push(`
        DB::table('${table.name}')->insert([`);
    
    for (const row of tableRows) {
      const values = table.columns
        .map(col => `'${col.name}' => ${phpValue(row[col.name])}`)
        .join(', ');
      inserts.push(`            [${values}],`);
    }
    
    inserts.push(`        ]);`);
  }

  return `${imports}${inserts.join('\n')}
    }
}
`;
}

function phpValue(value: Cell): string {
  if (value === null) return 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return String(value);
  return `'${String(value).replace(/'/g, "\\'")}'`;
}
```

### 2. Add to Export Options

Update the main export module:

```typescript
// src/export/format.ts
export { toLaravelSeeder } from './laravel';
```

### 3. Add Download Button

Update `components/download-bar.tsx`:

```typescript
const FORMATS = [
  { id: 'sql', label: '.sql', icon: Database },
  { id: 'json', label: '.json', icon: FileJson },
  { id: 'csv', label: '.csv', icon: FileSpreadsheet },
  { id: 'laravel', label: 'Laravel', icon: FileCode },  // NEW
] as const;
```

### 4. Handle Multi-File Formats

If the format produces multiple files, update `src/export/zip.ts`:

```typescript
import { toLaravelSeeder } from './laravel';

export function createExportZip(ir: SchemaIr, rows: RowSet, formats: string[]): Uint8Array {
  const files: Record<string, string> = {};
  
  if (formats.includes('laravel')) {
    files['database/seeders/DeshiMockSeeder.php'] = toLaravelSeeder(ir, rows);
  }
  // ... other formats
  
  return zipSync(files);
}
```

### 5. Add API Support

Update `app/api/generate/route.ts` if needed:

```typescript
// Return new format in response
return Response.json({
  rows: result.rows,
  sql: result.sql,
  json: result.json,
  csv: result.csv,
  laravel: toLaravelSeeder(ir, result.rows),  // NEW
});
```

### 6. Write Tests

Create `src/export/laravel.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';
import { toLaravelSeeder } from './laravel';
import type { SchemaIr, RowSet } from '../schema/ir';

describe('toLaravelSeeder', () => {
  const ir: SchemaIr = {
    tables: [{
      name: 'employees',
      columns: [
        { name: 'id', dataType: 'int', nullable: false, primaryKey: true, references: null },
        { name: 'name', dataType: 'text', nullable: false, primaryKey: false, references: null },
      ]
    }]
  };

  const rows: RowSet = {
    employees: [
      { id: 1, name: 'Fatema Akter' },
      { id: 2, name: 'Rahim Uddin' },
    ]
  };

  it('generates valid PHP syntax', () => {
    const output = toLaravelSeeder(ir, rows);
    expect(output).toContain('<?php');
    expect(output).toContain('class DeshiMockSeeder');
    expect(output).toContain("DB::table('employees')");
  });

  it('escapes single quotes in strings', () => {
    const rowsWithQuote: RowSet = {
      employees: [{ id: 1, name: "O'Brien" }]
    };
    const output = toLaravelSeeder(ir, rowsWithQuote);
    expect(output).toContain("\\'Brien");
  });

  it('handles null values', () => {
    const rowsWithNull: RowSet = {
      employees: [{ id: 1, name: null }]
    };
    const output = toLaravelSeeder(ir, rowsWithNull);
    expect(output).toContain("'name' => null");
  });
});
```

### 7. Run Tests

```bash
pnpm test -- src/export/laravel.test.ts
pnpm test
```

### 8. Update Documentation

Add to `docs/ui.md` and `docs/PRD.md` if it's a major feature.

## Checklist

- [ ] Formatter function handles all column types
- [ ] Special characters properly escaped
- [ ] Null values handled correctly
- [ ] Multi-table exports work
- [ ] Download button added to UI
- [ ] API returns new format
- [ ] Tests cover edge cases (quotes, nulls, empty tables)
- [ ] All tests pass
