import { expect, it } from "vitest";
import { pacificDay, runsLeft } from "./pacific";

it("rolls the day at Pacific midnight and counts down from 20", () => {
  expect(pacificDay(new Date("2026-10-06T06:59:00.000Z"))).toBe("2026-10-05");
  expect(pacificDay(new Date("2026-10-06T07:00:00.000Z"))).toBe("2026-10-06");
  expect(runsLeft(0)).toBe(20);
  expect(runsLeft(20)).toBe(0);
  expect(runsLeft(21)).toBe(0);
});
