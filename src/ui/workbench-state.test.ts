import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { defaultWorkbenchInputs, workbenchState } from "./workbench-state";

it("resets the schema field and row count after a successful generate", () => {
  expect(defaultWorkbenchInputs()).toEqual({
    schema: "",
    rows: limits.defaultRows,
  });
});

it("disables Generate on an empty schema and hides downloads", () => {
  expect(workbenchState({ schema: "  ", rows: 20, phase: "idle" })).toEqual({
    generateDisabled: true,
    message: null,
    showDownloads: false,
  });
  expect(
    workbenchState({ schema: "", rows: 20, phase: "idle" }).generateDisabled,
  ).toBe(true);
  expect(copy.emptyPreview).toBe("Generated tables show up here.");
});

it("reports a ninth table and a bad row count without clearing the schema", () => {
  const schema = Array.from(
    { length: 9 },
    (_, index) => `CREATE TABLE t${index} (id int);`,
  ).join("\n");
  const state = workbenchState({ schema, rows: 0, phase: "idle" });
  expect(state.generateDisabled).toBe(true);
  expect(state.message).toBe(copy.tooManyTables);
  expect(
    workbenchState({
      schema: "CREATE TABLE employees (id int);",
      rows: 0,
      phase: "idle",
    }).message,
  ).toBe(copy.badRowCount);
  expect(
    workbenchState({
      schema: "a".repeat(limits.maxSchemaBytes + 1),
      rows: 20,
      phase: "idle",
    }).message,
  ).toBe(copy.pasteTooLarge);
});

it("blocks Generate when the paste is not a readable schema", () => {
  const state = workbenchState({
    schema: `pgTable("customers", { id: integer("id").primaryKey() })`,
    rows: 20,
    phase: "idle",
  });
  expect(state.generateDisabled).toBe(true);
  expect(state.message).toBe(copy.unrecognizedSchema);
});
