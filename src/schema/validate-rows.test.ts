import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { validateRows } from "./validate-rows";

it("rejects blank, zero, fractions, and values above the cap", () => {
  for (const value of [Number.NaN, 0, -1, 1.5, 10_001]) {
    expect(validateRows(value)).toEqual({
      ok: false,
      message: copy.badRowCount,
    });
  }
});

it("accepts 20 and 10,000", () => {
  expect(validateRows(20)).toEqual({ ok: true, rows: 20 });
  expect(validateRows(10_000)).toEqual({ ok: true, rows: 10_000 });
});
