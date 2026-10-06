import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  defaultSchemaName,
  savedSchemaItems,
  savedSchemaLabel,
  savedSchemaOptions,
} from "./saved-schemas";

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
  expect(
    savedSchemaLabel(
      [
        {
          id: "4f663a14-86ad-4c3f-869a-9a9d7fb6506e",
          schemaName: "customers",
        },
      ],
      "4f663a14-86ad-4c3f-869a-9a9d7fb6506e",
    ),
  ).toBe("customers");
  expect(savedSchemaLabel([], "4f663a14-86ad-4c3f-869a-9a9d7fb6506e")).toBe("");
  expect(
    savedSchemaItems([
      { id: "run-1", schemaName: "customers" },
      { id: "run-2", schemaName: "orders" },
    ]),
  ).toEqual([
    { value: "run-1", label: "customers" },
    { value: "run-2", label: "orders" },
  ]);
  const save = readFileSync("app/api/history/route.ts", "utf8");
  expect(save).toContain("POST");
  expect(save).not.toContain("gemini");
  expect(save).not.toContain("generateTable");
  expect(save).not.toContain("execute_sql");
});
