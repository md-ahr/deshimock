import { expect, it } from "vitest";

import { limits, quotaTiers, validationLimits } from "./limits";

it("matches the production caps a user is told about", () => {
  expect(quotaTiers.free).toEqual({
    runsPerDay: 50,
    maxRowsPerTable: 1000,
  });
  expect(validationLimits.maxTables).toBe(20);
  expect(limits).toMatchObject({
    maxSchemaBytes: 100 * 1024,
    maxTables: 20,
    defaultRows: 20,
    maxRows: 10_000,
    geminiAbortMs: 30_000,
    model: "gemini-2.0-flash-lite",
  });
});
