import { describe, expect, it } from "vitest";

import { SEMANTICS } from "../semantics/types";
import type { ColumnIr } from "../schema/ir";

import { isDummyPlaceholder } from "./realistic-content";
import { generateCell } from "./generate-row";
import { generators, getGenerator } from "./registry";

describe("generators registry", () => {
  it("maps every semantic to a generator", () => {
    for (const semantic of SEMANTICS) {
      expect(generators[semantic]).toBeTypeOf("function");
      expect(getGenerator(semantic)).toBe(generators[semantic]);
    }
  });

  it("throws when pk.auto or fk.reference generators are invoked", () => {
    expect(() => getGenerator("pk.auto")(0, 1)).toThrow(/PK handled/);
    expect(() => getGenerator("fk.reference")(0, 1)).toThrow(/FK handled/);
  });

  it("returns null for pk/fk semantics in generateCell", () => {
    const column: ColumnIr = {
      name: "id",
      dataType: "int",
      nullable: false,
      primaryKey: true,
      references: null,
    };
    expect(generateCell(column, "pk.auto", 0, 42)).toBeNull();
    expect(generateCell(column, "fk.reference", 0, 42)).toBeNull();
  });

  it("never emits lorem or example.com placeholders from string generators", () => {
    const column: ColumnIr = {
      name: "payload",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    };
    const skip = new Set<keyof typeof generators>(["pk.auto", "fk.reference"]);

    for (const semantic of SEMANTICS) {
      if (skip.has(semantic)) {
        continue;
      }
      getGenerator(semantic);
      for (let i = 0; i < 40; i++) {
        const value = generateCell(column, semantic, i, 99);
        if (value === null || typeof value !== "string") {
          continue;
        }
        expect(isDummyPlaceholder(value)).toBe(false);
      }
    }
  });

  it("nulls nullable columns about ten percent of the time", () => {
    const column: ColumnIr = {
      name: "label",
      dataType: "text",
      nullable: true,
      primaryKey: false,
      references: null,
    };
    let nulls = 0;
    for (let i = 0; i < 100; i++) {
      if (generateCell(column, "generic.text", i, 0) === null) {
        nulls += 1;
      }
    }
    expect(nulls).toBeGreaterThan(0);
    expect(nulls).toBeLessThan(30);
  });
});
