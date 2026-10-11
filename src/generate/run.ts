import { toCsvByTable, toJsonExport } from "../export/format";
import { toSqlInsertsStreamed } from "../export/streaming";
import type { TokenUsage } from "../monitoring/cost";
import { calculateRunCost } from "../monitoring/cost";
import { withTimeout } from "../performance/timing";
import { generateCell } from "../generators/generate-row";
import type { LLMProvider } from "../llm/provider";
import { repairColumn } from "../locale/bd";
import { assignKeys } from "../relations/keys";
import type { Row, RowSet, TableIr } from "../schema/ir";
import { parseSchema } from "../schema/parse";
import { validatePaste } from "../schema/validate-paste";
import { validateRows } from "../schema/validate-rows";
import { classifySchema } from "../semantics/classify";
import type { Semantic } from "../semantics/types";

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

function columnSemantic(
  semantics: Map<string, Semantic>,
  table: string,
  column: string,
): Semantic {
  return semantics.get(`${table}.${column}`) ?? "generic.text";
}

const GENERATION_TIMEOUT_MS = 25_000;

export async function generateRun(input: {
  source: string;
  rowsPerTable: number;
  provider: LLMProvider;
  seed?: number;
  maxRows?: number;
}): Promise<{
  rows: RowSet;
  sql: string;
  json: string;
  csv: Record<string, string>;
  llmUsage: TokenUsage;
  costUsd: number;
  durationMs: number;
}> {
  const paste = validatePaste(input.source);
  if (!paste.ok) {
    throw new Error(paste.message);
  }

  const rowCount = validateRows(input.rowsPerTable, input.maxRows);
  if (!rowCount.ok) {
    throw new Error(rowCount.message);
  }

  const started = performance.now();
  const ir = parseSchema(input.source);
  const { semantics, usage: llmUsage } = await withTimeout(
    classifySchema(input.provider, ir),
    GENERATION_TIMEOUT_MS,
    "Generation timed out",
  );
  const seed = input.seed ?? Date.now();

  const rawRows: RowSet = {};
  for (const table of ir.tables) {
    rawRows[table.name] = Array.from({ length: rowCount.rows }, (_, index) => {
      const row: Row = {};
      for (const column of table.columns) {
        const semantic = columnSemantic(semantics, table.name, column.name);
        row[column.name] = generateCell(column, semantic, index, seed);
      }
      return row;
    });
  }

  const withKeys = assignKeys(ir, rawRows);

  const repairedRows: RowSet = {};
  for (const table of ir.tables) {
    repairedRows[table.name] = repairTableRows(
      table,
      withKeys[table.name] ?? [],
    );
  }

  const sql = toSqlInsertsStreamed(ir, repairedRows);
  const json = toJsonExport(repairedRows);
  const csv = toCsvByTable(repairedRows);

  return {
    rows: repairedRows,
    sql,
    json,
    csv,
    llmUsage,
    costUsd: calculateRunCost(llmUsage),
    durationMs: performance.now() - started,
  };
}
