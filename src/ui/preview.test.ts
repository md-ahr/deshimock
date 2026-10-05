import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import { previewTabs } from "./preview";

it("lists employees before payroll_items and keeps the shared id", () => {
  const ir = parseSql(`
    CREATE TABLE payroll_items (
      id INTEGER PRIMARY KEY,
      employee_id INTEGER NOT NULL REFERENCES employees(id)
    );
    CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  `);
  const tabs = previewTabs(ir, {
    payroll_items: [{ id: 1, employee_id: 1 }],
    employees: [{ id: 1, name: "Mohammad Abdullah Al Faruque Chowdhury" }],
  });
  expect(tabs.map((tab) => tab.table)).toEqual(["employees", "payroll_items"]);
  expect(tabs[1]!.rows[0]!.employee_id).toBe(tabs[0]!.rows[0]!.id);
});
