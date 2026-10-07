import { expect, it } from "vitest";
import { limits } from "../config/limits";
import { pacificDay, runsLeft } from "./pacific";

it("rolls the day at Pacific midnight and counts down from the daily cap", () => {
  expect(pacificDay(new Date("2026-10-06T06:59:00.000Z"))).toBe("2026-10-05");
  expect(pacificDay(new Date("2026-10-06T07:00:00.000Z"))).toBe("2026-10-06");
  expect(runsLeft(0)).toBe(limits.runsPerPacificDay);
  expect(runsLeft(limits.runsPerPacificDay)).toBe(0);
  expect(runsLeft(limits.runsPerPacificDay + 1)).toBe(0);
});
