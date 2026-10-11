import { describe, expect, it, vi } from "vitest";

import { GeminiProvider } from "./gemini-client";
import { createProvider } from "./index";
import type { LLMProvider } from "./provider";

describe("createProvider", () => {
  it("returns GeminiProvider for gemini", () => {
    const provider = createProvider("gemini");
    expect(provider).toBeInstanceOf(GeminiProvider);
  });
});

describe("LLMProvider", () => {
  it("classifyColumns returns empty mappings for an empty batch", async () => {
    const provider: LLMProvider = createProvider("gemini");
    await expect(provider.classifyColumns([])).resolves.toEqual({
      mappings: {},
    });
  });
});

describe("GeminiProvider.classifyColumns", () => {
  it("calls Gemini with the closed semantic enum in the prompt", async () => {
    let prompt = "";
    const fetchImpl: typeof fetch = async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as {
        contents?: Array<{ parts?: Array<{ text?: string }> }>;
      };
      prompt = body.contents?.[0]?.parts?.[0]?.text ?? "";
      return Response.json({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    mappings: { "products.sku": "generic.text" },
                  }),
                },
              ],
            },
          },
        ],
      });
    };

    const provider = new GeminiProvider({
      apiKey: "test-key",
      fetchImpl,
    });

    const result = await provider.classifyColumns([
      {
        table: "products",
        column: "sku",
        type: "text",
        nullable: true,
      },
    ]);

    expect(result).toEqual({
      mappings: { "products.sku": "generic.text" },
      usage: { promptTokens: 0, completionTokens: 0 },
    });
    expect(prompt).toContain("generic.text");
    expect(prompt).toContain("bd.mobile");
    expect(prompt).toContain("products.sku");
  });

  it("does not call the network when there are no columns", async () => {
    const fetchImpl = vi.fn();
    const provider = new GeminiProvider({ apiKey: "test-key", fetchImpl });

    await provider.classifyColumns([]);

    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
