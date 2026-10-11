import { expect, it } from "vitest";
import { runsToday } from "./history-count";

it("counts a missing history table as zero runs today", () => {
  expect(
    runsToday({
      rows: null,
      errorCode: "PGRST205",
      now: new Date("2026-10-06T12:00:00.000Z"),
    }),
  ).toEqual({ ok: true, count: 0 });
});

it("counts only rows from the current Bangladesh day", () => {
  const now = new Date("2026-10-06T12:00:00.000Z");
  expect(
    runsToday({
      rows: [
        { created_at: "2026-10-06T15:00:00.000Z" },
        { created_at: "2026-10-05T15:00:00.000Z" },
      ],
      errorCode: null,
      now,
    }),
  ).toEqual({ ok: true, count: 1 });
  expect(
    runsToday({
      rows: null,
      errorCode: "42501",
      now,
    }).ok,
  ).toBe(false);
});
