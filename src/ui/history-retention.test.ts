import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { copy } from "../config/copy";
import { runsToday } from "../quota/history-count";
import { keptHistory } from "./history-retention";

it("drops history that is 7 days old", () => {
  const now = new Date("2026-10-06T12:00:00.000Z");
  const day = 24 * 60 * 60 * 1000;
  const rows = [
    {
      id: "fresh",
      createdAt: new Date(now.getTime() - 7 * day + 1).toISOString(),
      removedAt: null,
    },
    {
      id: "due",
      createdAt: new Date(now.getTime() - 7 * day).toISOString(),
      removedAt: null,
    },
    {
      id: "older",
      createdAt: new Date(now.getTime() - 8 * day).toISOString(),
      removedAt: null,
    },
  ];

  expect(keptHistory(rows, now).map((row) => row.id)).toEqual(["fresh"]);
});

it("hides a deleted run and still counts it today", () => {
  const now = new Date("2026-10-06T20:00:00.000Z");
  const createdAt = "2026-10-06T18:00:00.000Z";

  expect(
    keptHistory([{ id: "gone", createdAt, removedAt: createdAt }], now),
  ).toEqual([]);
  expect(
    runsToday({
      rows: [{ created_at: createdAt }],
      errorCode: null,
      now,
    }),
  ).toEqual({ ok: true, count: 1 });

  expect(copy.historyDelete).toBe("Delete");
  expect(copy.historyDeleteTitle).toBe("Delete this saved run?");
  expect(copy.historyDeleteBody).toContain("cannot be undone");
  expect(copy.historyDeleteCancel).toBe("Cancel");
  expect(copy.historyRetention).toBe(
    "Runs older than 7 days are removed automatically.",
  );

  const history = readFileSync("src/ui/history.ts", "utf8");
  const route = readFileSync("app/api/history/[id]/route.ts", "utf8");
  const table = readFileSync("components/history-table.tsx", "utf8");
  const migration = readFileSync(
    "supabase/migrations/0003_history_delete.sql",
    "utf8",
  );
  expect(history).toContain("purgeExpiredHistory");
  expect(history).toContain("removed_at");
  expect(route).toContain("export async function DELETE");
  expect(route).not.toContain("gemini");
  expect(table).toContain("historyDelete");
  expect(table).toContain("historyRetention");
  expect(migration.toLowerCase()).toContain("for delete");
  expect(migration).toContain("removed_at");
});
