import { expect, it } from "vitest";

import type { SchemaIr } from "../schema/ir";

import type { Semantic } from "./types";
import { validateClassification } from "./validate-classification";

const ir: SchemaIr = {
  tables: [
    {
      name: "employees",
      columns: [
        {
          name: "id",
          dataType: "int",
          nullable: false,
          primaryKey: true,
          references: null,
        },
        {
          name: "name",
          dataType: "text",
          nullable: false,
          primaryKey: false,
          references: null,
        },
      ],
    },
  ],
};

it("accepts a complete mapping", () => {
  const mappings = new Map<string, Semantic>([
    ["employees.id", "pk.auto"],
    ["employees.name", "bd.name"],
  ]);
  expect(validateClassification(ir, mappings)).toBe(true);
});

it("rejects missing or extra keys", () => {
  expect(
    validateClassification(
      ir,
      new Map<string, Semantic>([["employees.id", "pk.auto"]]),
    ),
  ).toBe(false);
  expect(
    validateClassification(
      ir,
      new Map<string, Semantic>([
        ["employees.id", "pk.auto"],
        ["employees.name", "bd.name"],
        ["ghost.col", "generic.text"],
      ]),
    ),
  ).toBe(false);
});
