import { describe, expect, it } from "vitest";

import type { ColumnIr } from "../schema/ir";

import { classifyColumnHeuristic } from "./classify-heuristic";

function col(name: string, dataType: ColumnIr["dataType"] = "text"): ColumnIr {
  return {
    name,
    dataType,
    nullable: false,
    primaryKey: false,
    references: null,
  };
}

/** Matrix: domain table → column → expected semantic (heuristics + table context). */
const COVERAGE: Array<[string, string, string]> = [
  // E-commerce & inventory
  ["products", "name", "generic.product_name"],
  ["inventory_items", "sku", "generic.code"],
  ["orders", "status", "generic.status"],
  ["orders", "payment_method", "generic.payment_method"],
  ["customers", "name", "bd.name"],
  ["warehouses", "name", "generic.location"],
  // Blog & news
  ["users", "username", "generic.username"],
  ["posts", "status", "generic.content_status"],
  ["news_articles", "title", "generic.news_title"],
  ["comments", "comment_text", "generic.paragraph"],
  // ERP & HR
  ["employees", "name", "bd.name"],
  ["employees", "designation", "generic.designation"],
  ["departments", "name", "generic.department"],
  ["organizations", "name", "bd.company"],
  ["payroll_items", "employee_id", "fk.reference"],
  // Education
  ["students", "name", "bd.name"],
  ["teachers", "name", "bd.name"],
  ["courses", "name", "generic.course_name"],
  ["universities", "name", "bd.company"],
  ["enrollments", "status", "generic.enrollment_status"],
  // Healthcare
  ["patients", "name", "bd.name"],
  ["doctors", "name", "bd.name"],
  ["appointments", "status", "generic.appointment_status"],
  ["medicines", "name", "generic.medication_name"],
  ["hospitals", "name", "bd.company"],
  // Banking & fintech
  ["accounts", "status", "generic.account_status"],
  ["loans", "status", "generic.loan_status"],
  ["transactions", "amount", "bdt.amount"],
  // Real estate
  ["properties", "title", "generic.property_title"],
  ["tenants", "name", "bd.name"],
  // Logistics
  ["drivers", "name", "bd.name"],
  ["vehicles", "plate_no", "generic.vehicle_reg"],
  ["shipments", "tracking_no", "generic.code"],
  // NGO / projects
  ["projects", "name", "generic.project_name"],
  ["beneficiaries", "name", "bd.name"],
  // Hospitality
  ["menu_items", "name", "generic.product_name"],
  ["reservations", "status", "generic.appointment_status"],
  // BD locale
  ["users", "mobile", "bd.mobile"],
  ["users", "nid", "bd.nid"],
  ["users", "district", "bd.district"],
  ["users", "country", "bd.country"],
  ["users", "currency", "bd.currency"],
];

describe("domain coverage matrix", () => {
  it.each(COVERAGE)("%s.%s → %s", (table, column, semantic) => {
    expect(classifyColumnHeuristic(col(column), table)).toBe(semantic);
  });
});
