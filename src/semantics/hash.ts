import type { ColumnIr, SchemaIr, TableIr } from "../schema/ir";

function normalizeColumn(column: ColumnIr): ColumnIr {
  return {
    name: column.name,
    dataType: column.dataType,
    nullable: column.nullable,
    primaryKey: column.primaryKey,
    references: column.references
      ? {
          table: column.references.table,
          column: column.references.column,
        }
      : null,
  };
}

function normalizeTable(table: TableIr): TableIr {
  return {
    name: table.name,
    columns: [...table.columns]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(normalizeColumn),
  };
}

export function normalizeIr(ir: SchemaIr): string {
  const tables = [...ir.tables]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(normalizeTable);

  return JSON.stringify({ tables });
}

export async function computeSchemaHash(ir: SchemaIr): Promise<string> {
  const normalized = normalizeIr(ir);
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}
