import { describe, expect, it } from "vitest";

import type { SchemaIr } from "../schema/ir";
import { GeminiProvider } from "./gemini-client";
import { createProvider } from "./index";
import type { LLMProvider } from "./provider";

const emptySchema: SchemaIr = { tables: [] };

describe("createProvider", () => {
  it("returns GeminiProvider for gemini", () => {
    const provider = createProvider("gemini");
    expect(provider).toBeInstanceOf(GeminiProvider);
  });
});

describe("LLMProvider", () => {
  it("classifyColumns returns an empty array until task 06", async () => {
    const provider: LLMProvider = createProvider("gemini");
    await expect(provider.classifyColumns(emptySchema)).resolves.toEqual([]);
  });
});
