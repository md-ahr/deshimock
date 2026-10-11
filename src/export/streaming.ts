import type { Row, RowSet, SchemaIr } from "../schema/ir";

import { sanitizeIdentifier } from "./sanitize";

function sqlValue(value: Row[string]): string {
  if (value === null) {
    return "NULL";
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (typeof value === "boolean") {
    return value ? "TRUE" : "FALSE";
  }
  return `'${String(value).replaceAll("'", "''")}'`;
}

export function formatInsertRow(
  tableName: string,
  columnNames: string[],
  row: Row,
): string {
  const table = sanitizeIdentifier(tableName);
  const columns = columnNames.map((name) => sanitizeIdentifier(name));
  const values = columnNames.map((name) => sqlValue(row[name] ?? null));
  return `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${values.join(", ")})`;
}

export function* streamSqlInserts(
  ir: SchemaIr,
  rows: RowSet,
): Generator<string> {
  for (const table of ir.tables) {
    const columnNames = table.columns.map((column) => column.name);
    for (const row of rows[table.name] ?? []) {
      yield `${formatInsertRow(table.name, columnNames, row)};\n`;
    }
  }
}

export function toSqlInsertsStreamed(ir: SchemaIr, rows: RowSet): string {
  return Array.from(streamSqlInserts(ir, rows)).join("");
}
