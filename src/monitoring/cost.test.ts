import { describe, expect, it } from "vitest";

import { calculateCost, calculateRunCost, mergeUsage } from "./cost";

describe("calculateCost", () => {
  it("computes Gemini flash-lite pricing per 1k tokens", () => {
    const cost = calculateCost("gemini-2.0-flash-lite", {
      promptTokens: 1000,
      completionTokens: 1000,
    });
    expect(cost).toBeCloseTo(0.000075 + 0.0003, 8);
  });

  it("returns zero for unknown models", () => {
    expect(
      calculateCost("unknown", { promptTokens: 500, completionTokens: 500 }),
    ).toBe(0);
  });
});

it("calculateRunCost uses the configured model", () => {
  expect(calculateRunCost({ promptTokens: 0, completionTokens: 0 })).toBe(0);
});

it("mergeUsage sums token counts", () => {
  expect(
    mergeUsage(
      { promptTokens: 10, completionTokens: 5 },
      { promptTokens: 3, completionTokens: 7 },
    ),
  ).toEqual({ promptTokens: 13, completionTokens: 12 });
});
