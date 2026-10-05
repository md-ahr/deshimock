import { orderTables } from "../relations/keys";
import type { Row, RowSet, SchemaIr } from "../schema/ir";

export function previewTabs(
  ir: SchemaIr,
  rows: RowSet,
): { table: string; rows: Row[] }[] {
  return orderTables(ir).map((table) => ({
    table,
    rows: rows[table] ?? [],
  }));
}
