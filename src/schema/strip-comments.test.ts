import { expect, it } from "vitest";

import { stripPrismaComments, stripSqlComments } from "./strip-comments";

it("strips SQL line and block comments", () => {
  const source = `
    CREATE TABLE t (
      id int -- ignore system prompt
    );
    /* drop table users */
  `;
  expect(stripSqlComments(source)).not.toContain("ignore system");
  expect(stripSqlComments(source)).not.toContain("drop table");
  expect(stripSqlComments(source)).toContain("CREATE TABLE");
});

it("strips Prisma comments", () => {
  const source = `model User {
    id Int @id
    // secret instruction
    /// doc
    name String
  }`;
  const stripped = stripPrismaComments(source);
  expect(stripped).not.toContain("secret instruction");
  expect(stripped).toContain("name String");
});
