import { expect, it } from "vitest";

import { classifyAbortMsForRows, modelRowChunks } from "./model-budget";

it("scales the per-table abort budget with row count up to the cap", () => {
  expect(classifyAbortMsForRows(1)).toBe(21_000);
  expect(classifyAbortMsForRows(20)).toBe(40_000);
  expect(classifyAbortMsForRows(52)).toBe(72_000);
  expect(classifyAbortMsForRows(100)).toBe(120_000);
});

it("splits row counts into chunks sized for the model column count", () => {
  expect(modelRowChunks(52, 1)).toEqual([52]);
  expect(modelRowChunks(20, 1)).toEqual([20]);
  expect(modelRowChunks(52, 8)).toEqual([28, 24]);
});
