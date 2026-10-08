import { expect, it } from "vitest";
import { isWesternName } from "../locale/bd";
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
  expect(calls).toHaveLength(1);
  expect(calls.join("\n")).not.toContain("CREATE TABLE");
  expect(result.rows.payroll_items[0]!.employee_id).toBe(
    result.rows.employees[0]!.id,
  );
  expect(result.csv.employees).toContain("Fatema Akter");
});

it("repairs Western model values into Bangladesh locale fields", async () => {
  const result = await generateRun({
    source: `CREATE TABLE employees (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      district TEXT NOT NULL,
      home_address TEXT NOT NULL,
      salary INTEGER NOT NULL
    );`,
    rowsPerTable: 1,
    callModel: async () =>
      JSON.stringify({
        table: "employees",
        rows: [
          {
            id: 1,
            name: "John Smith",
            mobile: "+1 202 555 0147",
            district: "Springfield",
            home_address: "742 Evergreen Terrace",
            salary: "$500",
          },
        ],
      }),
  });

  const row = result.rows.employees[0]!;
  expect(isWesternName(String(row.name))).toBe(false);
  expect(row.mobile).toMatch(/^01[789]\d{8}$/);
  expect(row.district).toBe("Dhaka");
  expect(row.home_address).toBe("House 12, Road 4, Dhanmondi, Dhaka");
  expect(row.salary).toBe(45000);
});

it("chunks large row counts into multiple model calls per table", async () => {
  const calls: { table: string; rows: number }[] = [];
  await generateRun({
    source: `CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT NOT NULL);`,
    rowsPerTable: 52,
    callModel: async (call) => {
      calls.push({ table: call.table, rows: call.rows });
      return JSON.stringify({
        table: call.table,
        rows: Array.from({ length: call.rows }, (_, index) => ({
          id: index + 1,
          label: `Row ${index + 1}`,
        })),
      });
    },
  });

  expect(calls).toEqual([{ table: "items", rows: 52 }]);
});

it("omits integer primary keys and foreign keys from the model IR", async () => {
  const calls: string[] = [];
  await generateRun({
    source,
    rowsPerTable: 1,
    callModel: async (call) => {
      calls.push(call.irJson);
      return JSON.stringify({
        table: call.table,
        rows: [{ name: "Fatema Akter" }],
      });
    },
  });

  expect(calls).toHaveLength(1);
  const employeeIr = JSON.parse(calls[0]!);
  expect(employeeIr.columns.map((c: { name: string }) => c.name)).toEqual([
    "name",
  ]);
});
