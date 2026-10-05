import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { defaultSchemaName, savedSchemaOptions } from "./saved-schemas";

it("defaults the name from the first table and lists saved schemas newest first", () => {
  expect(defaultSchemaName(["employees", "payroll_items"])).toBe("employees");
  expect(defaultSchemaName([])).toBe("Schema");
  expect(
    savedSchemaOptions([
      { id: "old", schemaName: "HRMS", createdAt: "2026-10-05T00:00:00.000Z" },
      {
        id: "new",
        schemaName: "Payroll",
        createdAt: "2026-10-05T01:00:00.000Z",
      },
    ]).map((row) => row.schemaName),
  ).toEqual(["Payroll", "HRMS"]);
  const save = readFileSync("app/api/history/route.ts", "utf8");
  expect(save).toContain("POST");
  expect(save).not.toContain("gemini");
  expect(save).not.toContain("generateTable");
  expect(save).not.toContain("execute_sql");
});
