import { expect, it } from "vitest";
import { generateRun } from "./run";

const source = `
  CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, mobile TEXT NOT NULL);
  CREATE TABLE payroll_items (
    id INTEGER PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id)
  );
`;

it("calls once per table with IR and overwrites the foreign key", async () => {
  const calls: string[] = [];
  const result = await generateRun({
    source,
    rowsPerTable: 1,
    callModel: async (call) => {
      calls.push(call.irJson);
      if (call.table === "employees") {
        return JSON.stringify({
          table: "employees",
          rows: [{ id: 9, name: "Fatema Akter", mobile: "01712345678" }],
        });
      }
      return JSON.stringify({
        table: "payroll_items",
        rows: [{ id: 9, employee_id: 999 }],
      });
    },
  });
  expect(calls).toHaveLength(2);
  expect(calls.join("\n")).not.toContain("CREATE TABLE");
  expect(result.rows.payroll_items[0]!.employee_id).toBe(
    result.rows.employees[0]!.id,
  );
  expect(result.csv.employees).toContain("Fatema Akter");
});
