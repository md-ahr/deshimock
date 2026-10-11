import type { SchemaIr } from "../schema/ir";

import { columnKey } from "./classify-heuristic";
import type { Semantic } from "./types";

export function validateClassification(
  ir: SchemaIr,
  mappings: Map<string, Semantic>,
): boolean {
  for (const table of ir.tables) {
    for (const column of table.columns) {
      const key = columnKey(table.name, column.name);
      if (!mappings.has(key)) {
        return false;
      }
    }
  }

  for (const key of mappings.keys()) {
    const [tableName, columnName] = key.split(".");
    const table = ir.tables.find((entry) => entry.name === tableName);
    if (!table) {
      return false;
    }
    if (!table.columns.some((column) => column.name === columnName)) {
      return false;
    }
  }

  return true;
}
