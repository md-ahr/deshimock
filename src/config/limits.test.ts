import { expect, it } from "vitest";
import { limits } from "./limits";

it("matches the production caps a user is told about", () => {
  expect(limits).toEqual({
    maxSchemaBytes: 100 * 1024,
    maxTables: 8,
    defaultRows: 20,
    maxRows: 100,
    runsPerPacificDay: 30,
    geminiAbortMs: 30_000,
    runBudgetMs: 180_000,
    maxOutputTokens: 8192,
    model: "gemini-3-flash-preview",
    temperature: 0,
    thinkingLevel: "minimal",
    glmModel: "glm-5.3-flash",
    glmBaseUrl: "https://api.z.ai/api/coding/paas/v4",
    glmAbortMs: 30_000,
    glmAbortBaseMs: 20_000,
    glmAbortPerRowMs: 1_000,
    glmAbortMaxMs: 120_000,
    glmMaxOutputTokens: 8192,
    glmTemperature: 0,
    glmMaxConcurrent: 4,
    glmSlotTtlSeconds: 130,
    glmSlotPollMs: 200,
    generationInflightTtlSeconds: 150,
  });
});
