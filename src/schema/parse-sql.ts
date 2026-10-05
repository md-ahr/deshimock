import type { ColumnIr, SchemaIr } from "./ir";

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

function parseColumn(definition: string): ColumnIr {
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

export function parseSql(source: string): SchemaIr {
  const tables: SchemaIr["tables"] = [];

  for (const match of source.matchAll(
    /create\s+table\s+(\w+)\s*\(([\s\S]*?)\)\s*;/gi,
  )) {
    const name = match[1] ?? "";
    const body = match[2] ?? "";
    tables.push({ name, columns: splitColumns(body).map(parseColumn) });
  }

  return { tables };
}
