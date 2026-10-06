import { parseSchema } from "../schema/parse";
import { keptHistory } from "./history-retention";

export type MatchableRun = {
  id: string;
  source: string;
  rowsPerTable: number;
  createdAt: string;
  removedAt: string | null;
};

export function schemaFingerprint(source: string): string {
  return JSON.stringify(parseSchema(source));
}

function newestKept<
  T extends { source: string; createdAt: string; removedAt: string | null },
>(rows: T[], source: string, now: Date): T | null {
  const wanted = schemaFingerprint(source);
  const kept = keptHistory(rows, now).filter(
    (row) => schemaFingerprint(row.source) === wanted,
  );
  return (
    [...kept].sort((left, right) =>
      right.createdAt.localeCompare(left.createdAt),
    )[0] ?? null
  );
}

export function matchingSavedSchema<
  T extends Omit<MatchableRun, "rowsPerTable">,
>(rows: T[], source: string, now: Date): T | null {
  return newestKept(rows, source, now);
}

export function matchingSavedRun<T extends MatchableRun>(
  rows: T[],
  input: { source: string; rowsPerTable: number },
  now: Date,
): T | null {
  return newestKept(
    rows.filter((row) => row.rowsPerTable === input.rowsPerTable),
    input.source,
    now,
  );
}
