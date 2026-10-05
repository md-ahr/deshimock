import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import { assignKeys, orderTables } from "./keys";

const ir = parseSql(`
  CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
  CREATE TABLE payroll_items (
    id INTEGER PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id)
  );
`);

it("places employees before payroll_items and copies a real parent id", () => {
  expect(orderTables(ir)).toEqual(["employees", "payroll_items"]);
  const next = assignKeys(ir, {
    employees: [{ id: 999, name: "Fatema Akter" }],
    payroll_items: [{ id: 50, employee_id: 999 }],
  });
  expect(next.employees[0]!.id).toBe(1);
  expect(next.payroll_items[0]!.employee_id).toBe(1);
});
