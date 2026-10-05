import { expect, it } from "vitest";
import { limits } from "./limits";

it("matches the production caps a user is told about", () => {
  expect(limits).toEqual({
    maxSchemaBytes: 100 * 1024,
    maxTables: 8,
    defaultRows: 20,
    maxRows: 100,
    runsPerPacificDay: 20,
    geminiAbortMs: 30_000,
    runBudgetMs: 8_000,
    maxOutputTokens: 8192,
    model: "gemini-3-flash-preview",
    temperature: 0,
    thinkingLevel: "minimal",
  });
});
