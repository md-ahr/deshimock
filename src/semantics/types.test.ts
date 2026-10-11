import { describe, expect, it } from "vitest";

import { isSemantic } from "./index";
import { ClassificationSchema, SemanticSchema } from "./schema";
import { SEMANTICS, type Semantic } from "./types";

describe("SEMANTICS", () => {
  it("includes every closed semantic type", () => {
    expect(SEMANTICS).toHaveLength(25);
    for (const semantic of SEMANTICS) {
      expect(isSemantic(semantic)).toBe(true);
    }
  });
});

describe("isSemantic", () => {
  it("accepts valid semantic strings", () => {
    expect(isSemantic("bd.name")).toBe(true);
    expect(isSemantic("generic.float")).toBe(true);
    expect(isSemantic("pk.auto")).toBe(true);
  });

  it("rejects unknown strings", () => {
    expect(isSemantic("bd.bank_account")).toBe(false);
    expect(isSemantic("")).toBe(false);
    expect(isSemantic("generic.TEXT")).toBe(false);
  });
});

describe("SemanticSchema", () => {
  it("parses each semantic in SEMANTICS", () => {
    for (const semantic of SEMANTICS) {
      expect(SemanticSchema.parse(semantic)).toBe(semantic);
    }
  });

  it("rejects values outside the closed set", () => {
    expect(() => SemanticSchema.parse("not.a.semantic")).toThrow();
  });
});

describe("ClassificationSchema", () => {
  it("parses column name mappings", () => {
    const mappings: Record<string, Semantic> = {
      full_name: "bd.name",
      mobile: "bd.mobile",
      id: "pk.auto",
    };
    expect(ClassificationSchema.parse({ mappings })).toEqual({ mappings });
  });

  it("rejects invalid mapping values", () => {
    expect(() =>
      ClassificationSchema.parse({
        mappings: { col: "invalid" },
      }),
    ).toThrow();
  });
});
