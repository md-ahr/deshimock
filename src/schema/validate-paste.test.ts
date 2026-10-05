import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { validatePaste } from "./validate-paste";

it("rejects a paste over 100 KB and keeps the reason", () => {
  const result = validatePaste("a".repeat(limits.maxSchemaBytes + 1));
  expect(result).toEqual({ ok: false, message: copy.pasteTooLarge });
});

it("rejects a ninth CREATE TABLE", () => {
  const sql = Array.from(
    { length: 9 },
    (_, index) => `CREATE TABLE t${index} (id int);`,
  ).join("\n");
  expect(validatePaste(sql)).toEqual({
    ok: false,
    message: copy.tooManyTables,
  });
});

it("accepts one table under the byte cap", () => {
  expect(validatePaste("CREATE TABLE employees (id int);")).toEqual({
    ok: true,
  });
});
