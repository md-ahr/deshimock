import { dhakaDay } from "./dhaka";

const missingHistoryTable = "PGRST205";

export function runsToday(input: {
  rows: { created_at: string }[] | null;
  errorCode: string | null;
  now: Date;
}): { ok: true; count: number } | { ok: false } {
  if (input.errorCode === missingHistoryTable) {
    return { ok: true, count: 0 };
  }
  if (input.errorCode) {
    return { ok: false };
  }

  const today = dhakaDay(input.now);
  return {
    ok: true,
    count: (input.rows ?? []).filter(
      (row) => dhakaDay(new Date(row.created_at)) === today,
    ).length,
  };
}
