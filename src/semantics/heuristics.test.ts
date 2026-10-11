import { describe, expect, it } from "vitest";

import type { ColumnIr, SchemaIr } from "../schema/ir";

import {
  classifyColumnHeuristic,
  classifyWithHeuristics,
  columnKey,
} from "./classify-heuristic";
import { classifyByHeuristic, classifyByType } from "./heuristics";

describe("classifyByHeuristic", () => {
  describe("keys", () => {
    it("classifies id as pk.auto", () => {
      expect(classifyByHeuristic("id")).toBe("pk.auto");
      expect(classifyByHeuristic("ID")).toBe("pk.auto");
    });

    it("classifies *_id as fk.reference", () => {
      expect(classifyByHeuristic("user_id")).toBe("fk.reference");
      expect(classifyByHeuristic("order_item_id")).toBe("fk.reference");
    });

    it("does not treat id as substring false positive", () => {
      expect(classifyByHeuristic("valid")).toBeNull();
      expect(classifyByHeuristic("middle")).toBeNull();
    });
  });

  describe("BD columns", () => {
    it.each([
      ["department_name", "generic.department"],
      ["dept_name", "generic.department"],
      ["department", "generic.department"],
      ["dept", "generic.department"],
      ["department_title", "generic.department"],
      ["location", "generic.location"],
      ["office_location", "generic.location"],
      ["work_location", "generic.location"],
    ])("org pattern %s → %s", (column, semantic) => {
      expect(classifyByHeuristic(column)).toBe(semantic);
    });

    it("keeps department_id as fk.reference, not department name", () => {
      expect(classifyByHeuristic("department_id")).toBe("fk.reference");
    });

    it.each([
      ["full_name", "bd.name"],
      ["employee_name", "bd.name"],
      ["name", "bd.name"],
      ["user_name", "bd.name"],
    ])("name pattern %s → %s", (column, semantic) => {
      expect(classifyByHeuristic(column)).toBe(semantic);
    });

    it.each([
      ["mobile", "bd.mobile"],
      ["phone", "bd.mobile"],
      ["cell", "bd.mobile"],
      ["contact", "bd.mobile"],
      ["user_mobile", "bd.mobile"],
    ])("mobile pattern %s → %s", (column, semantic) => {
      expect(classifyByHeuristic(column)).toBe(semantic);
    });

    it.each([
      ["nid", "bd.nid"],
      ["national_id", "bd.nid"],
      ["user_nid", "bd.nid"],
    ])("nid pattern %s → %s", (column, semantic) => {
      expect(classifyByHeuristic(column)).toBe(semantic);
    });

    it.each([
      ["district", "bd.district"],
      ["zila", "bd.district"],
      ["home_district", "bd.district"],
      ["division", "bd.division"],
      ["bibhag", "bd.division"],
      ["thana", "bd.thana"],
      ["upazila", "bd.thana"],
      ["address", "bd.address"],
      ["addr", "bd.address"],
      ["postcode", "bd.postcode"],
      ["postal_code", "bd.postcode"],
      ["zip", "bd.postcode"],
    ])("locale pattern %s → %s", (column, semantic) => {
      expect(classifyByHeuristic(column)).toBe(semantic);
    });
  });

  describe("BDT", () => {
    it.each([
      ["amount", "bdt.amount"],
      ["total_price", "bdt.amount"],
      ["unit_cost", "bdt.amount"],
      ["salary", "bdt.salary"],
      ["monthly_wage", "bdt.salary"],
      ["annual_income", "bdt.salary"],
    ])("money pattern %s → %s", (column, semantic) => {
      expect(classifyByHeuristic(column)).toBe(semantic);
    });
  });

  describe("generic", () => {
    it.each([
      ["email", "bd.email"],
      ["e_mail", "bd.email"],
      ["status", "generic.status"],
      ["order_state", "generic.status"],
      ["sku", "generic.code"],
      ["product_code", "generic.code"],
      ["city", "bd.district"],
      ["website", "generic.url"],
      ["profile_url", "generic.url"],
      ["created_at", "generic.timestamp"],
      ["updated_at", "generic.timestamp"],
      ["event_timestamp", "generic.timestamp"],
      ["birth_date", "generic.date"],
      ["dob", "generic.date"],
      ["is_active", "generic.bool"],
      ["has_access", "generic.bool"],
      ["can_edit", "generic.bool"],
      ["uuid", "generic.uuid"],
      ["row_guid", "generic.uuid"],
    ])("generic pattern %s → %s", (column, semantic) => {
      expect(classifyByHeuristic(column)).toBe(semantic);
    });
  });

  it("returns null for unrecognized columns", () => {
    expect(classifyByHeuristic("metadata")).toBeNull();
    expect(classifyByHeuristic("payload")).toBeNull();
  });
});

describe("classifyByType", () => {
  it.each([
    ["int", "generic.int"],
    ["integer", "generic.int"],
    ["bigint", "generic.int"],
    ["bool", "generic.bool"],
    ["boolean", "generic.bool"],
    ["uuid", "generic.uuid"],
    ["timestamp", "generic.timestamp"],
    ["timestamptz", "generic.timestamp"],
    ["date", "generic.date"],
    ["decimal", "generic.float"],
    ["numeric", "generic.float"],
    ["float", "generic.float"],
    ["double precision", "generic.float"],
    ["text", "generic.text"],
    ["varchar", "generic.text"],
    ["character varying", "generic.text"],
  ])("maps SQL type %s → %s", (dataType, semantic) => {
    expect(classifyByType(dataType)).toBe(semantic);
  });

  it("returns null for unknown types", () => {
    expect(classifyByType("jsonb")).toBeNull();
    expect(classifyByType("bytea")).toBeNull();
  });
});

function column(
  name: string,
  dataType: ColumnIr["dataType"] = "text",
  overrides: Partial<ColumnIr> = {},
): ColumnIr {
  return {
    name,
    dataType,
    nullable: true,
    primaryKey: false,
    references: null,
    ...overrides,
  };
}

describe("classifyWithHeuristics", () => {
  it("classifies known columns and lists the rest for LLM", () => {
    const schema: SchemaIr = {
      tables: [
        {
          name: "employees",
          columns: [
            column("id", "int", { primaryKey: true }),
            column("full_name", "text"),
            column("mobile", "text"),
            column("department_id", "int", {
              references: { table: "departments", column: "id" },
            }),
            column("notes", "text"),
          ],
        },
      ],
    };

    const { mappings, needsLlm } = classifyWithHeuristics(schema);

    expect(mappings[columnKey("employees", "id")]).toBe("pk.auto");
    expect(mappings[columnKey("employees", "full_name")]).toBe("bd.name");
    expect(mappings[columnKey("employees", "mobile")]).toBe("bd.mobile");
    expect(mappings[columnKey("employees", "department_id")]).toBe(
      "fk.reference",
    );
    expect(mappings[columnKey("employees", "notes")]).toBe("generic.paragraph");
    expect(needsLlm).toEqual([]);
  });

  it("queues columns with no name or type heuristic for LLM", () => {
    const metadata: ColumnIr = {
      name: "metadata",
      dataType: "jsonb" as ColumnIr["dataType"],
      nullable: true,
      primaryKey: false,
      references: null,
    };

    const schema: SchemaIr = {
      tables: [{ name: "products", columns: [metadata] }],
    };

    expect(classifyColumnHeuristic(metadata)).toBeNull();
    expect(classifyWithHeuristics(schema).needsLlm).toEqual([
      { table: "products", column: metadata },
    ]);
  });

  it("prefers name heuristics over type fallback", () => {
    const schema: SchemaIr = {
      tables: [
        {
          name: "users",
          columns: [column("email", "text")],
        },
      ],
    };

    expect(
      classifyWithHeuristics(schema).mappings[columnKey("users", "email")],
    ).toBe("bd.email");
  });

  it("falls back to type when name is unrecognized", () => {
    const schema: SchemaIr = {
      tables: [
        {
          name: "items",
          columns: [column("payload", "bool")],
        },
      ],
    };

    expect(
      classifyWithHeuristics(schema).mappings[columnKey("items", "payload")],
    ).toBe("generic.bool");
  });

  it("classifies departments.name as department, not person name", () => {
    const schema: SchemaIr = {
      tables: [
        {
          name: "departments",
          columns: [
            column("id", "int", { primaryKey: true }),
            column("name", "text"),
            column("location", "text"),
          ],
        },
      ],
    };

    const { mappings } = classifyWithHeuristics(schema);
    expect(mappings[columnKey("departments", "name")]).toBe(
      "generic.department",
    );
    expect(mappings[columnKey("departments", "location")]).toBe(
      "generic.location",
    );
  });

  it("uses FK reference when name does not match *_id", () => {
    const schema: SchemaIr = {
      tables: [
        {
          name: "orders",
          columns: [
            column("customer", "int", {
              references: { table: "customers", column: "id" },
            }),
          ],
        },
      ],
    };

    expect(
      classifyWithHeuristics(schema).mappings[columnKey("orders", "customer")],
    ).toBe("fk.reference");
  });
});
