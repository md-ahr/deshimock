import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { parseSql } from "../schema/parse-sql";
import { previewTabs } from "./preview";

it("centers the empty preview with a table icon and helper", () => {
  expect(copy.emptyPreview).toBe("Generated tables show up here.");
  expect(copy.emptyPreviewHelp).toBe(
    "Paste SQL or Prisma on the left, then Generate.",
  );
  const source = readFileSync("components/preview-panel.tsx", "utf8");
  expect(source).toContain("Table2Icon");
  expect(source).toContain("emptyPreviewHelp");
  expect(source).toContain("items-center");
  expect(source).toContain("justify-center");
  expect(source).toContain("text-center");
});

it("sticks the preview column below the header on desktop", () => {
  const columns = readFileSync("components/workbench-columns.tsx", "utf8");
  const page = readFileSync("app/generate/page.tsx", "utf8");
  expect(columns).toContain("pageFrame.previewAside");
  expect(columns).toContain("PreviewPanel");
  expect(page).toContain("WorkbenchColumns");
  expect(page).not.toContain("<SchemaForm");
});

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
