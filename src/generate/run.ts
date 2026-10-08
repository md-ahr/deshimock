import { glmAbortMsForRows, glmRowChunks } from "../config/model-budget";
import { toCsvByTable, toJsonExport, toSqlInserts } from "../export/format";
import { acceptModelJson } from "../gemini/accept";
import { repairColumn } from "../locale/bd";
import {
  glmColumns,
  glmMaxOutputTokens,
  mergeModelRow,
  modelPayloadJson,
} from "./model-payload";
import { assignKeys, orderTables } from "../relations/keys";
import type { Row, RowSet, TableIr } from "../schema/ir";
import { parseSchema } from "../schema/parse";
import { validatePaste } from "../schema/validate-paste";
import { validateRows } from "../schema/validate-rows";

export type ModelCall = {
  table: string;
  irJson: string;
  rows: number;
  abortMs: number;
  maxTokens: number;
};

async function modelRowsForTable(
  table: TableIr,
  rowsPerTable: number,
  callModel: (call: ModelCall) => Promise<string>,
): Promise<Row[]> {
  const modelCols = glmColumns(table);
  if (modelCols.length === 0) {
    return Array.from({ length: rowsPerTable }, (_, index) =>
      mergeModelRow(table, {}, index),
    );
  }

  const chunks = glmRowChunks(rowsPerTable, modelCols.length);
  const combined: Row[] = [];

  for (const chunkRows of chunks) {
    const text = await callModel({
      table: table.name,
      irJson: modelPayloadJson(table, chunkRows),
      rows: chunkRows,
      abortMs: glmAbortMsForRows(chunkRows),
      maxTokens: glmMaxOutputTokens(chunkRows, modelCols.length),
    });
    const offset = combined.length;
    combined.push(
      ...acceptModelJson(text).rows.map((row, index) =>
        mergeModelRow(table, row, offset + index),
      ),
    );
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

  const accepted = await Promise.all(
    orderTables(ir).map(async (tableName) => {
      const table = ir.tables.find((item) => item.name === tableName);
      if (!table) {
        throw new Error(`missing table ${tableName}`);
      }

      const rows = await modelRowsForTable(
        table,
        rowCount.rows,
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
