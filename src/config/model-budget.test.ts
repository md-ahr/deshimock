import { expect, it } from "vitest";

import { glmAbortMsForRows, glmRowChunks } from "./model-budget";

it("scales the per-table abort budget with row count up to the cap", () => {
  expect(glmAbortMsForRows(1)).toBe(21_000);
  expect(glmAbortMsForRows(20)).toBe(40_000);
  expect(glmAbortMsForRows(52)).toBe(72_000);
  expect(glmAbortMsForRows(100)).toBe(90_000);
});

it("splits row counts into chunks of at most the default row count", () => {
  expect(glmRowChunks(52)).toEqual([20, 20, 12]);
  expect(glmRowChunks(20)).toEqual([20]);
});
