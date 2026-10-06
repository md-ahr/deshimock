import { expect, it } from "vitest";
import { downloadControls, downloadPlan } from "./downloads";

it("downloads one CSV for one table and a zip name for two", () => {
  expect(downloadPlan(["Employees"]).csv).toEqual({
    kind: "file",
    name: "deshimock-employees.csv",
  });
  expect(downloadPlan(["employees", "payroll_items"])).toEqual({
    sql: "deshimock-tables.sql",
    json: "deshimock-tables.json",
    csv: { kind: "zip", name: "deshimock-tables.zip" },
  });
});

it("labels downloads by format and uses ZIP when csv is a zip", () => {
  expect(downloadControls(["Employees"])).toEqual([
    { format: "sql", name: "deshimock-employees.sql", label: "SQL" },
    { format: "json", name: "deshimock-employees.json", label: "JSON" },
    { format: "csv", name: "deshimock-employees.csv", label: "CSV" },
  ]);
  expect(downloadControls(["employees", "payroll_items"]).at(-1)).toEqual({
    format: "csv",
    name: "deshimock-tables.zip",
    label: "ZIP",
  });
});
