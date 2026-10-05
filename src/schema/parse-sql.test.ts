import { expect, it } from "vitest";
import { parseSql } from "./parse-sql";

it("reads employees columns, nullability, and the primary key", () => {
  const ir = parseSql(`
    CREATE TABLE employees (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      notes TEXT
    );
  `);
  expect(ir.tables).toEqual([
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
        {
          name: "notes",
          dataType: "text",
          nullable: true,
          primaryKey: false,
          references: null,
        },
      ],
    },
  ]);
});

it("keeps a column-level REFERENCES target", () => {
  const ir = parseSql(`
    CREATE TABLE employees (id INTEGER PRIMARY KEY);
    CREATE TABLE payroll_items (
      id INTEGER PRIMARY KEY,
      employee_id INTEGER NOT NULL REFERENCES employees(id)
    );
  `);
  const payroll = ir.tables[1]!;
  expect(payroll.columns[1]).toMatchObject({
    name: "employee_id",
    nullable: false,
    references: { table: "employees", column: "id" },
  });
});
