import { expect, it } from "vitest";

import { quotaTiers } from "../config/limits";

import { dhakaDay, dhakaResetMessage, runsLeft } from "./dhaka";

it("rolls the day at midnight Bangladesh time (UTC+6)", () => {
  expect(dhakaDay(new Date("2026-10-06T17:59:00.000Z"))).toBe("2026-10-06");
  expect(dhakaDay(new Date("2026-10-06T18:00:00.000Z"))).toBe("2026-10-07");
});

it("describes the reset window in Bangladesh time", () => {
  expect(dhakaResetMessage()).toBe("Resets at midnight Bangladesh time.");
});

it("counts down from the tier daily cap", () => {
  const limit = quotaTiers.free.runsPerDay;
  expect(runsLeft(0, limit)).toBe(limit);
  expect(runsLeft(limit, limit)).toBe(0);
  expect(runsLeft(limit + 1, limit)).toBe(0);
});
