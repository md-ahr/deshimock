import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { validatePaste } from "./validate-paste";

it("rejects a paste over 100 KB and keeps the reason", () => {
  const result = validatePaste("a".repeat(limits.maxSchemaBytes + 1));
  expect(result).toEqual({ ok: false, message: copy.pasteTooLarge });
});

it("rejects more than the table cap", () => {
  const sql = Array.from(
    { length: limits.maxTables + 1 },
    (_, index) => `CREATE TABLE t${index} (id int);`,
  ).join("\n");
  expect(validatePaste(sql)).toEqual({
    ok: false,
    message: copy.tooManyTables,
  });
});

it("rejects dangerous SQL patterns", () => {
  expect(validatePaste("CREATE TABLE t (id int); DROP TABLE users;")).toEqual({
    ok: false,
    message: copy.disallowedSchemaPattern,
  });
});

it("accepts one table under the byte cap", () => {
  expect(validatePaste("CREATE TABLE employees (id int);")).toEqual({
    ok: true,
  });
  expect(
    validatePaste("model Employee {\n  id Int @id\n  name String\n}"),
  ).toEqual({ ok: true });
});

it("rejects a paste that is not SQL CREATE TABLE or Prisma", () => {
  const drizzle = `
    pgTable("customers", {
      id: integer("id").primaryKey(),
      name: text("name").notNull(),
    })
  `;
  expect(validatePaste(drizzle)).toEqual({
    ok: false,
    message: copy.unrecognizedSchema,
  });
  expect(validatePaste("hello")).toEqual({
    ok: false,
    message: copy.unrecognizedSchema,
  });
  expect(validatePaste("   ")).toEqual({ ok: true });
});

it("rejects SQL or Prisma that does not yield a table", () => {
  expect(validatePaste("CREATE TABLE employees (id int)")).toEqual({
    ok: false,
    message: copy.unreadableSchema,
  });
  expect(validatePaste("model Customer {\n}")).toEqual({
    ok: false,
    message: copy.unreadableSchema,
  });
});
