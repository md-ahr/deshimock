import type { ColumnIr } from "../schema/ir";
import type { Semantic } from "../semantics/types";

import { columnSeed } from "./column-seed";
import { getGenerator } from "./registry";
import type { Cell } from "./types";

export function generateCell(
  column: ColumnIr,
  semantic: Semantic,
  index: number,
  seed: number,
): Cell {
  if (semantic === "pk.auto" || semantic === "fk.reference") {
    return null;
  }

  if (column.nullable && (index + seed) % 10 === 0) {
    return null;
  }

  return getGenerator(semantic)(index, columnSeed(column, seed));
}
