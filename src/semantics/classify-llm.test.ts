import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";

import type { LLMProvider } from "../llm/provider";
import type { ColumnIr } from "../schema/ir";

import { columnKey } from "./classify-heuristic";
import { classifyWithLlm } from "./classify-llm";

function skuColumn(): ColumnIr {
  return {
    name: "sku",
    dataType: "text",
    nullable: true,
    primaryKey: false,
    references: null,
  };
}

describe("classifyWithLlm", () => {
  it("returns validated mappings from the provider", async () => {
    const key = columnKey("products", "sku");
    const provider: LLMProvider = {
      classifyColumns: vi.fn().mockResolvedValue({
        mappings: { [key]: "generic.text" },
      }),
    };

    const result = await classifyWithLlm(provider, [
      { table: "products", column: skuColumn() },
    ]);

    expect(provider.classifyColumns).toHaveBeenCalledWith([
      {
        table: "products",
        column: "sku",
        type: "text",
        nullable: true,
      },
    ]);
    expect(result.mappings.get(key)).toBe("generic.text");
  });

  it("returns an empty map when there is nothing to classify", async () => {
    const provider: LLMProvider = {
      classifyColumns: vi.fn(),
    };

    const result = await classifyWithLlm(provider, []);

    expect(result.mappings.size).toBe(0);
    expect(provider.classifyColumns).not.toHaveBeenCalled();
  });

  it("rejects responses that fail Zod validation", async () => {
    const provider: LLMProvider = {
      classifyColumns: vi.fn().mockResolvedValue({
        mappings: { "products.sku": "not.a.semantic" },
      }),
    };

    await expect(
      classifyWithLlm(provider, [{ table: "products", column: skuColumn() }]),
    ).rejects.toBeInstanceOf(ZodError);
  });

  it("rejects unknown semantics outside the closed enum", async () => {
    const provider: LLMProvider = {
      classifyColumns: vi.fn().mockResolvedValue({
        mappings: { "products.sku": "bd.unknown_field" },
      }),
    };

    await expect(
      classifyWithLlm(provider, [{ table: "products", column: skuColumn() }]),
    ).rejects.toBeInstanceOf(ZodError);
  });
});
