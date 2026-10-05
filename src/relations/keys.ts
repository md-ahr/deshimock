import type { SchemaIr, Row, RowSet } from "../schema/ir";

export function orderTables(ir: SchemaIr): string[] {
  const names = ir.tables.map((table) => table.name);
  const incoming = new Map(names.map((name) => [name, 0]));
  const children = new Map(names.map((name) => [name, [] as string[]]));

  for (const table of ir.tables) {
    const parents = new Set(
      table.columns.flatMap((column) =>
        column.references ? [column.references.table] : [],
      ),
    );
    for (const parent of parents) {
      incoming.set(table.name, (incoming.get(table.name) ?? 0) + 1);
      children.get(parent)?.push(table.name);
    }
  }

  const ready = names.filter((name) => incoming.get(name) === 0);
  const ordered: string[] = [];

  while (ready.length > 0) {
    const name = ready.shift();
    if (!name) {
      break;
    }
    ordered.push(name);
    for (const child of children.get(name) ?? []) {
      const next = (incoming.get(child) ?? 1) - 1;
      incoming.set(child, next);
      if (next === 0) {
        ready.push(child);
      }
    }
  }

  return ordered;
}

export function assignKeys(ir: SchemaIr, rows: RowSet): RowSet {
  const next: RowSet = {};

  for (const tableName of orderTables(ir)) {
    const table = ir.tables.find((item) => item.name === tableName);
    if (!table) {
      continue;
    }

    next[tableName] = (rows[tableName] ?? []).map((row, index) => {
      const copy: Row = { ...row };

      for (const column of table.columns) {
        if (column.primaryKey) {
          copy[column.name] = index + 1;
        }
      }

      for (const column of table.columns) {
        const reference = column.references;
        if (!reference) {
          continue;
        }
        const parents = next[reference.table];
        if (!parents || parents.length === 0) {
          throw new Error(`missing parent ${reference.table}`);
        }
        const parentKey = parents[index % parents.length]?.[reference.column];
        if (parentKey === undefined || parentKey === null) {
          throw new Error(`missing parent ${reference.table}`);
        }
        copy[column.name] = parentKey;
      }

      return copy;
    });
  }

  return next;
}
