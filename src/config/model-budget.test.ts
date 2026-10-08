import { expect, it } from "vitest";

import { glmAbortMsForRows, glmRowChunks } from "./model-budget";

it("scales the per-table abort budget with row count up to the cap", () => {
  expect(glmAbortMsForRows(1)).toBe(21_000);
  expect(glmAbortMsForRows(20)).toBe(40_000);
  expect(glmAbortMsForRows(52)).toBe(72_000);
  expect(glmAbortMsForRows(100)).toBe(120_000);
});

it("splits row counts into chunks sized for the model column count", () => {
  expect(glmRowChunks(52, 1)).toEqual([52]);
  expect(glmRowChunks(20, 1)).toEqual([20]);
  expect(glmRowChunks(52, 8)).toEqual([28, 24]);
});
