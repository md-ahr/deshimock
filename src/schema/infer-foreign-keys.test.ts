import { describe, expect, it } from "vitest";

import { inferForeignKeys } from "./infer-foreign-keys";
import type { SchemaIr } from "./ir";

const blogSchema: SchemaIr = {
  tables: [
    {
      name: "users",
      columns: [
        {
          name: "id",
          dataType: "int",
          nullable: false,
          primaryKey: true,
          references: null,
        },
      ],
    },
    {
      name: "posts",
      columns: [
        {
          name: "id",
          dataType: "int",
          nullable: false,
          primaryKey: true,
          references: null,
        },
        {
          name: "author_id",
          dataType: "int",
          nullable: false,
          primaryKey: false,
          references: null,
        },
      ],
    },
    {
      name: "comments",
      columns: [
        {
          name: "post_id",
          dataType: "int",
          nullable: false,
          primaryKey: false,
          references: null,
        },
        {
          name: "user_id",
          dataType: "int",
          nullable: false,
          primaryKey: false,
          references: null,
        },
      ],
    },
  ],
};

describe("inferForeignKeys", () => {
  it("links author_id to users.id when REFERENCES is omitted", () => {
    const ir = inferForeignKeys(blogSchema);
    const author = ir.tables
      .find((t) => t.name === "posts")
      ?.columns.find((c) => c.name === "author_id");
    expect(author?.references).toEqual({ table: "users", column: "id" });
  });

  it("links post_id and user_id to parent tables", () => {
    const ir = inferForeignKeys(blogSchema);
    const comments = ir.tables.find((t) => t.name === "comments")!;
    expect(
      comments.columns.find((c) => c.name === "post_id")?.references,
    ).toEqual({ table: "posts", column: "id" });
    expect(
      comments.columns.find((c) => c.name === "user_id")?.references,
    ).toEqual({ table: "users", column: "id" });
  });

  it("does not override explicit REFERENCES", () => {
    const ir = inferForeignKeys({
      tables: [
        {
          name: "employees",
          columns: [
            {
              name: "id",
              dataType: "int",
              nullable: false,
              primaryKey: true,
              references: null,
            },
          ],
        },
        {
          name: "payroll_items",
          columns: [
            {
              name: "employee_id",
              dataType: "int",
              nullable: false,
              primaryKey: false,
              references: { table: "employees", column: "id" },
            },
          ],
        },
      ],
    });
    const fk = ir.tables[1].columns[0];
    expect(fk.references).toEqual({ table: "employees", column: "id" });
  });
});
