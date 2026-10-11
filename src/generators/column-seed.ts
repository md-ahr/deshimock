import type { ColumnIr } from "../schema/ir";

/** Stable per-column offset so cells in one row are not identical. */
export function columnSeed(column: ColumnIr, runSeed: number): number {
  let hash = runSeed;
  for (let i = 0; i < column.name.length; i += 1) {
    hash = (hash * 31 + column.name.charCodeAt(i)) % 2_147_483_647;
  }
  return hash;
}
