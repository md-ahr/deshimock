import { describe, expect, it } from "vitest";

import type { ColumnIr, SchemaIr } from "../schema/ir";

import { computeSchemaHash, normalizeIr } from "./hash";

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

describe("normalizeIr", () => {
  it("produces the same string when table order differs", () => {
    const a: SchemaIr = {
      tables: [
        { name: "users", columns: [column("id", "int")] },
        { name: "orders", columns: [column("id", "int")] },
      ],
    };
    const b: SchemaIr = {
      tables: [
        { name: "orders", columns: [column("id", "int")] },
        { name: "users", columns: [column("id", "int")] },
      ],
    };

    expect(normalizeIr(a)).toBe(normalizeIr(b));
  });

  it("produces the same string when column order differs", () => {
    const a: SchemaIr = {
      tables: [
        {
          name: "users",
          columns: [column("email", "text"), column("id", "int")],
        },
      ],
    };
    const b: SchemaIr = {
      tables: [
        {
          name: "users",
          columns: [column("id", "int"), column("email", "text")],
        },
      ],
    };

    expect(normalizeIr(a)).toBe(normalizeIr(b));
  });
});

describe("computeSchemaHash", () => {
  it("returns the same hash for equivalent schemas", async () => {
    const a: SchemaIr = {
      tables: [
        { name: "users", columns: [column("email", "text")] },
        { name: "orders", columns: [column("id", "int")] },
      ],
    };
    const b: SchemaIr = {
      tables: [
        { name: "orders", columns: [column("id", "int")] },
        { name: "users", columns: [column("email", "text")] },
      ],
    };

    const hashA = await computeSchemaHash(a);
    const hashB = await computeSchemaHash(b);

    expect(hashA).toBe(hashB);
    expect(hashA).toMatch(/^[a-f0-9]{64}$/);
  });

  it("returns different hashes when schema content differs", async () => {
    const a: SchemaIr = {
      tables: [{ name: "users", columns: [column("email", "text")] }],
    };
    const b: SchemaIr = {
      tables: [{ name: "users", columns: [column("phone", "text")] }],
    };

    expect(await computeSchemaHash(a)).not.toBe(await computeSchemaHash(b));
  });
});
