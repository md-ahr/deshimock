import { describe, expect, it, vi } from "vitest";

import type { LLMProvider } from "../llm/provider";
import type { ColumnIr, SchemaIr } from "../schema/ir";

import { createMemoryCache } from "./cache";
import { columnKey } from "./classify-heuristic";
import { classifySchema } from "./classify";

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

describe("classifySchema", () => {
  it("uses heuristics only when every column is recognized", async () => {
    const schema: SchemaIr = {
      tables: [
        {
          name: "users",
          columns: [column("email", "text")],
        },
      ],
    };

    const provider: LLMProvider = {
      classifyColumns: vi.fn(),
    };

    const { semantics } = await classifySchema(
      provider,
      schema,
      createMemoryCache(),
    );

    expect(semantics.get(columnKey("users", "email"))).toBe("bd.email");
    expect(provider.classifyColumns).not.toHaveBeenCalled();
  });

  it("sends only unrecognized columns to the LLM", async () => {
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
          columns: [
            column("id", "int", { primaryKey: true }),
            column("sku", "text"),
            metadata,
          ],
        },
      ],
    };

    const provider: LLMProvider = {
      classifyColumns: vi.fn().mockResolvedValue({
        mappings: { [columnKey("products", "metadata")]: "generic.text" },
      }),
    };

    const { semantics } = await classifySchema(
      provider,
      schema,
      createMemoryCache(),
    );

    expect(semantics.get(columnKey("products", "id"))).toBe("pk.auto");
    expect(semantics.get(columnKey("products", "sku"))).toBe("generic.code");
    expect(semantics.get(columnKey("products", "metadata"))).toBe(
      "generic.text",
    );
    expect(provider.classifyColumns).toHaveBeenCalledTimes(1);
    expect(provider.classifyColumns).toHaveBeenCalledWith([
      {
        table: "products",
        column: "metadata",
        type: "jsonb",
        nullable: true,
      },
    ]);
  });
});
