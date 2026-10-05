import { expect, it } from "vitest";
import { downloadPlan } from "./downloads";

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
