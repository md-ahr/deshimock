import { expect, it } from "vitest";
import { parseSql } from "../schema/parse-sql";
import {
  downloadName,
  toCsvByTable,
  toJsonExport,
  toSqlInserts,
} from "./format";

it("quotes a comma and names the file from the table", () => {
  const ir = parseSql(
    "CREATE TABLE employees (id INTEGER PRIMARY KEY, notes TEXT);",
  );
  const rows = { employees: [{ id: 1, notes: "House 12, Road 4, Dhanmondi" }] };
  expect(toSqlInserts(ir, rows)).toContain(
    `INSERT INTO "employees" ("id", "notes") VALUES (1, 'House 12, Road 4, Dhanmondi');`,
  );
  expect(JSON.parse(toJsonExport(rows)).employees[0].notes).toBe(
    "House 12, Road 4, Dhanmondi",
  );
  expect(toCsvByTable(rows).employees).toContain(
    '"House 12, Road 4, Dhanmondi"',
  );
  expect(downloadName("Employees", "csv")).toBe("deshimock-employees.csv");
});

it("writes column names on the first CSV line", () => {
  const rows = {
    customers: [
      {
        name: "Fatema Akter",
        mobile: "01712345678",
        district: "Dhaka",
      },
    ],
  };
  expect(toCsvByTable(rows).customers.split("\n")[0]).toBe(
    "name,mobile,district",
  );
});
