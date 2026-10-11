import { validationLimits } from "../config/limits";

import type { ColumnIr, SchemaIr } from "./ir";
import { stripPrismaComments } from "./strip-comments";

const SCALAR_TYPES = new Set([
  "Int",
  "BigInt",
  "String",
  "Boolean",
  "DateTime",
  "Decimal",
  "Float",
  "Json",
  "Bytes",
]);

function dataType(raw: string): ColumnIr["dataType"] {
  switch (raw) {
    case "Int":
    case "BigInt":
      return "int";
    case "Boolean":
      return "bool";
    case "Decimal":
    case "Float":
      return "numeric";
    case "DateTime":
      return "timestamp";
    default:
      return "text";
  }
}

function parseFieldLine(line: string): {
  name: string;
  typeName: string;
  nullable: boolean;
  primaryKey: boolean;
} | null {
  const field = line.match(/^\s*(\w+)\s+(\w+)(\[\])?(\?)?/);
  if (!field) {
    return null;
  }
  const name = field[1];
  const typeName = field[2];
  if (!name || !typeName) {
    return null;
  }
  const primaryKey = line.includes("@id");
  const nullable = primaryKey ? false : field[4] === "?";
  return { name, typeName, nullable, primaryKey };
}

export function parsePrisma(source: string): SchemaIr {
  const cleaned = stripPrismaComments(source);
  const tables: SchemaIr["tables"] = [];

  for (const match of cleaned.matchAll(/model\s+(\w+)\s*\{([^}]*)\}/g)) {
    const name = match[1] ?? "";
    const body = match[2] ?? "";
    const columns: ColumnIr[] = [];

    for (const line of body.split("\n")) {
      if (line.includes("@relation(fields:")) {
        const relation = line.match(
          /@relation\(\s*fields:\s*\[(\w+)\]\s*,\s*references:\s*\[(\w+)\]\s*\)/,
        );
        const table = line.match(/^\s*\w+\s+(\w+)/)?.[1];
        const fieldName = relation?.[1];
        const column = relation?.[2];
        const target = columns.find((item) => item.name === fieldName);
        if (target && table && column) {
          target.references = { table, column };
        }
        continue;
      }

      const parsed = parseFieldLine(line);
      if (!parsed) {
        continue;
      }

      if (line.includes("[]") || !SCALAR_TYPES.has(parsed.typeName)) {
        continue;
      }

      columns.push({
        name: parsed.name,
        dataType: dataType(parsed.typeName),
        nullable: parsed.nullable,
        primaryKey: parsed.primaryKey,
        references: null,
      });
    }

    if (columns.length > validationLimits.maxColumnsPerTable) {
      throw new Error(
        `Maximum ${validationLimits.maxColumnsPerTable} columns per table`,
      );
    }
    tables.push({ name, columns });
  }

  return { tables };
}
