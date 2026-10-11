import type { ColumnIr, SchemaIr } from "../schema/ir";

import { classifyByHeuristic, classifyByType } from "./heuristics";
import { classifyByTableContext } from "./table-context";
import type { Semantic } from "./types";

export function columnKey(table: string, column: string): string {
  return `${table}.${column}`;
}

export function classifyColumnHeuristic(
  column: ColumnIr,
  tableName?: string,
): Semantic | null {
  if (tableName) {
    const byTable = classifyByTableContext(tableName, column);
    if (byTable) return byTable;
  }
  const byName = classifyByHeuristic(column.name);
  if (byName) return byName;
  if (column.references) return "fk.reference";
  return classifyByType(column.dataType);
}

export type HeuristicClassifyResult = {
  mappings: Record<string, Semantic>;
  needsLlm: Array<{ table: string; column: ColumnIr }>;
};

export function classifyWithHeuristics(
  schema: SchemaIr,
): HeuristicClassifyResult {
  const mappings: Record<string, Semantic> = {};
  const needsLlm: Array<{ table: string; column: ColumnIr }> = [];

  for (const table of schema.tables) {
    for (const column of table.columns) {
      const semantic = classifyColumnHeuristic(column, table.name);
      const key = columnKey(table.name, column.name);
      if (semantic) {
        mappings[key] = semantic;
      } else {
        needsLlm.push({ table: table.name, column });
      }
    }
  }

  return { mappings, needsLlm };
}
