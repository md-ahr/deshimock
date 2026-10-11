import { validationLimits } from "../config/limits";

import type { ColumnIr, SchemaIr } from "./ir";
import { stripSqlComments } from "./strip-comments";

function splitColumns(body: string): string[] {
  const columns: string[] = [];
  let current = "";
  let depth = 0;

  for (const char of body) {
    if (char === "(") {
      depth += 1;
    } else if (char === ")") {
      depth -= 1;
    }

    if (char === "," && depth === 0) {
      columns.push(current.trim());
      current = "";
      continue;
    }

    current += char;
  }

  const last = current.trim();
  if (last.length > 0) {
    columns.push(last);
  }

  return columns;
}

function dataType(raw: string): ColumnIr["dataType"] {
  const type = raw.toUpperCase();
  if (type === "INTEGER" || type === "INT") {
    return "int";
  }
  return "text";
}

function references(definition: string): ColumnIr["references"] {
  const match = definition.match(/references\s+(\w+)\s*\(\s*(\w+)\s*\)/i);
  const table = match?.[1];
  const column = match?.[2];
  if (!table || !column) {
    return null;
  }
  return { table, column };
}

function isTableConstraint(definition: string): boolean {
  const upper = definition.trim().toUpperCase();
  return (
    upper.startsWith("FOREIGN KEY") ||
    upper.startsWith("PRIMARY KEY") ||
    upper.startsWith("UNIQUE") ||
    upper.startsWith("CONSTRAINT") ||
    upper.startsWith("CHECK")
  );
}

function parseColumn(definition: string): ColumnIr | null {
  if (isTableConstraint(definition)) {
    return null;
  }
  const [name = "", rawType = ""] = definition.trim().split(/\s+/);
  const upper = definition.toUpperCase();
  const primaryKey = upper.includes("PRIMARY KEY");

  return {
    name,
    dataType: dataType(rawType),
    nullable: !(upper.includes("NOT NULL") || primaryKey),
    primaryKey,
    references: references(definition),
  };
}

function assertParseBudget(started: number): void {
  if (Date.now() - started > validationLimits.parseTimeoutMs) {
    throw new Error("Schema parsing timed out");
  }
}

function enforceTableLimits(table: SchemaIr["tables"][number]): void {
  if (table.columns.length > validationLimits.maxColumnsPerTable) {
    throw new Error(
      `Maximum ${validationLimits.maxColumnsPerTable} columns per table`,
    );
  }
}

export function parseSql(source: string): SchemaIr {
  const cleaned = stripSqlComments(source);
  const tables: SchemaIr["tables"] = [];
  const started = Date.now();

  for (const match of cleaned.matchAll(
    /create\s+table\s+(\w+)\s*\(([\s\S]*?)\)\s*;/gi,
  )) {
    assertParseBudget(started);
    const name = match[1] ?? "";
    const body = match[2] ?? "";
    const table = {
      name,
      columns: splitColumns(body)
        .map(parseColumn)
        .filter((column): column is ColumnIr => column !== null),
    };
    enforceTableLimits(table);
    tables.push(table);
  }

  return { tables };
}
