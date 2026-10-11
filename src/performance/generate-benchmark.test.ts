import { describe, expect, it } from "vitest";

import type { LLMProvider } from "../llm/provider";

import { generateRun } from "../generate/run";

const noopProvider: LLMProvider = {
  async classifyColumns() {
    return { mappings: {} };
  },
};

const wideSchema = `
CREATE TABLE bench (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  district TEXT NOT NULL,
  salary INTEGER NOT NULL
);
`;

describe("generate benchmark", () => {
  it("10k rows generates in under 5s", async () => {
    const start = performance.now();
    await generateRun({
      source: wideSchema,
      rowsPerTable: 10_000,
      provider: noopProvider,
      seed: 1,
    });
    expect(performance.now() - start).toBeLessThan(5000);
  });
});
