import { glmAbortMsForRows, glmRowChunks } from "../config/model-budget";
import { toCsvByTable, toJsonExport, toSqlInserts } from "../export/format";
import { acceptModelJson } from "../gemini/accept";
import { repairColumn } from "../locale/bd";
import { assignKeys, orderTables } from "../relations/keys";
import type { Row, RowSet, TableIr } from "../schema/ir";
import { parseSchema } from "../schema/parse";
import { validatePaste } from "../schema/validate-paste";
import { validateRows } from "../schema/validate-rows";

export type ModelCall = {
  table: string;
  irJson: string;
  rows: number;
  parentKeys: Record<string, Array<string | number>>;
  abortMs: number;
};

function parentKeysFor(
  table: TableIr,
  planned: RowSet,
): Record<string, Array<string | number>> {
  const keys: Record<string, Array<string | number>> = {};

  for (const column of table.columns) {
    const reference = column.references;
    if (!reference || keys[reference.table]) {
      continue;
    }

    keys[reference.table] = (planned[reference.table] ?? []).flatMap((row) => {
      const value = row[reference.column];
      return typeof value === "string" || typeof value === "number"
        ? [value]
        : [];
    });
  }

  return keys;
}

async function modelRowsForTable(
  table: TableIr,
  rowsPerTable: number,
  planned: RowSet,
  callModel: (call: ModelCall) => Promise<string>,
): Promise<Row[]> {
  const parentKeys = parentKeysFor(table, planned);
  const chunks = glmRowChunks(rowsPerTable);
  const combined: Row[] = [];

  for (const chunkRows of chunks) {
    const text = await callModel({
      table: table.name,
      irJson: JSON.stringify({
        ...table,
        locale: "BD",
        localeFormats: {
          names: "latin-bengali",
          mobile: "01x-or-+880",
          nid: "10-13-17-digits",
          districts: 64,
          money: "BDT",
          country: "Bangladesh",
        },
        rows: chunkRows,
        parentKeys,
      }),
      rows: chunkRows,
      parentKeys,
      abortMs: glmAbortMsForRows(chunkRows),
    });
    combined.push(...acceptModelJson(text).rows);
  }

  return combined.slice(0, rowsPerTable);
}

function repairTableRows(table: TableIr, rows: Row[]): Row[] {
  return rows.map((row) => {
    const next: Row = { ...row };
    for (const column of table.columns) {
      const value = next[column.name];
      next[column.name] = repairColumn(
        column,
        value === undefined ? null : value,
      );
    }
    return next;
  });
}

export async function generateRun(input: {
  source: string;
  rowsPerTable: number;
  callModel: (call: ModelCall) => Promise<string>;
}): Promise<{
  rows: RowSet;
  sql: string;
  json: string;
  csv: Record<string, string>;
}> {
  const paste = validatePaste(input.source);
  if (!paste.ok) {
    throw new Error(paste.message);
  }

  const rowCount = validateRows(input.rowsPerTable);
  if (!rowCount.ok) {
    throw new Error(rowCount.message);
  }

  const ir = parseSchema(input.source);
  const placeholders: RowSet = {};
  for (const table of ir.tables) {
    placeholders[table.name] = Array.from(
      { length: rowCount.rows },
      () => ({}),
    );
  }
  const planned = assignKeys(ir, placeholders);

  const accepted = await Promise.all(
    orderTables(ir).map(async (tableName) => {
      const table = ir.tables.find((item) => item.name === tableName);
      if (!table) {
        throw new Error(`missing table ${tableName}`);
      }

      const rows = await modelRowsForTable(
        table,
        rowCount.rows,
        planned,
        input.callModel,
      );

      return { table, body: { table: table.name, rows } };
    }),
  );

  const combined: RowSet = {};
  for (const { table, body } of accepted) {
    combined[table.name] = repairTableRows(table, body.rows);
  }

  const rows = assignKeys(ir, combined);

  return {
    rows,
    sql: toSqlInserts(ir, rows),
    json: toJsonExport(rows),
    csv: toCsvByTable(rows),
  };
}
