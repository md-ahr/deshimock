import { afterEach, describe, expect, it, vi } from "vitest";

import type { LLMProvider } from "../llm/provider";
import type { ColumnIr, SchemaIr } from "../schema/ir";

import { classifySchema } from "./classify";
import { columnKey } from "./classify-heuristic";
import { createMemoryCache } from "./cache";
import type { Semantic } from "./types";

function column(
  name: string,
  dataType: ColumnIr["dataType"],
  overrides: Partial<ColumnIr> = {},
): ColumnIr {
  return {
    name,
    dataType,
    nullable: false,
    primaryKey: false,
    references: null,
    ...overrides,
  };
}

describe("createMemoryCache", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("stores and retrieves mappings", async () => {
    const cache = createMemoryCache();
    const mappings = new Map<string, Semantic>([
      ["users.email", "generic.email"],
    ]);

    await cache.set("abc123", mappings);
    const hit = await cache.get("abc123");

    expect(hit).not.toBeNull();
    expect(hit?.get("users.email")).toBe("generic.email");
  });

  it("returns null for unknown keys", async () => {
    const cache = createMemoryCache();
    expect(await cache.get("missing")).toBeNull();
  });

  it("expires entries after TTL", async () => {
    vi.useFakeTimers();
    const cache = createMemoryCache();
    const mappings = new Map<string, Semantic>([["x", "generic.text"]]);

    await cache.set("key", mappings, 1000);
    expect(await cache.get("key")).not.toBeNull();

    vi.advanceTimersByTime(1001);
    expect(await cache.get("key")).toBeNull();
  });
});

describe("classifySchema cache integration", () => {
  it("skips the LLM on cache hit", async () => {
    const metadata: ColumnIr = {
      name: "metadata",
      dataType: "jsonb" as ColumnIr["dataType"],
      nullable: true,
      primaryKey: false,
      references: null,
    };

    const schema: SchemaIr = {
      tables: [
        {
          name: "products",
          columns: [column("id", "int", { primaryKey: true }), metadata],
        },
      ],
    };

    const provider: LLMProvider = {
      classifyColumns: vi.fn().mockResolvedValue({
        mappings: { [columnKey("products", "metadata")]: "generic.text" },
      }),
    };

    const cache = createMemoryCache();

    await classifySchema(provider, schema, cache);
    await classifySchema(provider, schema, cache);

    expect(provider.classifyColumns).toHaveBeenCalledTimes(1);
  });
});
