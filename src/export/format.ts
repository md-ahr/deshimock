import type { Cell, RowSet, SchemaIr } from "../schema/ir";

import { sanitizeIdentifier } from "./sanitize";

function sqlValue(value: Cell): string {
  if (value === null) {
    return "NULL";
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (typeof value === "boolean") {
    return value ? "TRUE" : "FALSE";
  }
  return `'${value.replaceAll("'", "''")}'`;
}

export function toSqlInserts(ir: SchemaIr, rows: RowSet): string {
  const statements: string[] = [];

  for (const table of ir.tables) {
    const columns = table.columns.map((column) =>
      sanitizeIdentifier(column.name),
    );
    const tableName = sanitizeIdentifier(table.name);
    for (const row of rows[table.name] ?? []) {
      const values = table.columns.map((column) =>
        sqlValue(row[column.name] ?? null),
      );
      statements.push(
        `INSERT INTO ${tableName} (${columns.join(", ")}) VALUES (${values.join(", ")});`,
      );
    }
  }

  return statements.join("\n");
}

export function toJsonExport(rows: RowSet): string {
  return JSON.stringify(rows);
}

function csvField(value: Cell): string {
  const text = value === null ? "" : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export function toCsvByTable(rows: RowSet): Record<string, string> {
  const files: Record<string, string> = {};

  for (const [table, tableRows] of Object.entries(rows)) {
    const columns = Object.keys(tableRows[0] ?? {});
    const header = columns.map((column) => csvField(column)).join(",");
    const lines = tableRows.map((row) =>
      columns.map((column) => csvField(row[column] ?? null)).join(","),
    );
    files[table] = columns.length === 0 ? "" : [header, ...lines].join("\n");
  }

  return files;
}

export function downloadName(
  table: string,
  ext: "sql" | "json" | "csv",
): string {
  const slug = table
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `deshimock-${slug}.${ext}`;
}
