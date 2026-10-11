import { describe, expect, it } from "vitest";

import type { ColumnIr } from "../schema/ir";

import { classifyByTableContext } from "./table-context";

function col(name: string): ColumnIr {
  return {
    name,
    dataType: "text",
    nullable: false,
    primaryKey: false,
    references: null,
  };
}

describe("classifyByTableContext", () => {
  it.each([
    ["products", "name", "generic.product_name"],
    ["inventory_items", "name", "generic.product_name"],
    ["categories", "name", "generic.category"],
    ["suppliers", "name", "bd.company"],
    ["employees", "name", "bd.name"],
    ["customers", "name", "bd.name"],
    ["news_articles", "title", "generic.news_title"],
    ["orders", "status", "generic.status"],
    ["posts", "status", "generic.content_status"],
    ["warehouses", "name", "generic.location"],
    ["students", "name", "bd.name"],
    ["courses", "name", "generic.course_name"],
    ["medicines", "name", "generic.medication_name"],
    ["properties", "title", "generic.property_title"],
    ["projects", "name", "generic.project_name"],
    ["appointments", "status", "generic.appointment_status"],
    ["enrollments", "status", "generic.enrollment_status"],
    ["accounts", "status", "generic.account_status"],
    ["loans", "status", "generic.loan_status"],
    ["universities", "name", "bd.company"],
  ] as const)("table %s column %s → %s", (table, column, semantic) => {
    expect(classifyByTableContext(table, col(column))).toBe(semantic);
  });
});
