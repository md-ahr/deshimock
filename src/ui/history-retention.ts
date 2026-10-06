const DAY_MS = 24 * 60 * 60 * 1000;

export const HISTORY_RETENTION_MS = 7 * DAY_MS;

export type HistoryAgeRow = {
  createdAt: string;
  removedAt: string | null;
};

export function historyRetentionCutoff(now: Date): Date {
  return new Date(now.getTime() - HISTORY_RETENTION_MS);
}

export function isHistoryExpired(createdAt: string, now: Date): boolean {
  const created = Date.parse(createdAt);
  if (Number.isNaN(created)) {
    return true;
  }
  return created <= historyRetentionCutoff(now).getTime();
}

export function keptHistory<T extends HistoryAgeRow>(
  rows: T[],
  now: Date,
): T[] {
  return rows.filter(
    (row) => row.removedAt === null && !isHistoryExpired(row.createdAt, now),
  );
}
