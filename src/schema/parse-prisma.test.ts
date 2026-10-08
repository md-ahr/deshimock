import { expect, it } from "vitest";
import { parsePrisma } from "./parse-prisma";

it("marks String? nullable and reads a relation", () => {
  const ir = parsePrisma(`
    model Employee {
      id    Int     @id
      notes String?
    }
    model PayrollItem {
      id         Int      @id
      employeeId Int
      employee   Employee @relation(fields: [employeeId], references: [id])
    }
  `);
  expect(ir.tables[0]!.columns[1]).toMatchObject({
    name: "notes",
    nullable: true,
  });
  expect(ir.tables[1]!.columns[1]).toMatchObject({
    name: "employeeId",
    references: { table: "Employee", column: "id" },
  });
});

it("skips list relations, maps DateTime, and omits @relation navigations", () => {
  const ir = parsePrisma(`
    model User {
      id           Int      @id @default(autoincrement())
      username     String   @unique
      email        String   @unique
      passwordHash String
      createdAt    DateTime @default(now())
      posts        Post[]
    }
    model Category {
      id    Int    @id @default(autoincrement())
      name  String
      slug  String @unique
      posts Post[]
    }
    model Post {
      id          Int       @id @default(autoincrement())
      authorId    Int
      categoryId  Int?
      title       String
      slug        String    @unique
      content     String
      status      String    @default("draft")
      publishedAt DateTime?
      createdAt   DateTime  @default(now())
      updatedAt   DateTime  @updatedAt
      author      User      @relation(fields: [authorId], references: [id])
      category    Category? @relation(fields: [categoryId], references: [id])
    }
  `);

  const user = ir.tables.find((t) => t.name === "User")!;
  expect(user.columns.map((c) => c.name)).toEqual([
    "id",
    "username",
    "email",
    "passwordHash",
    "createdAt",
  ]);
  expect(user.columns.find((c) => c.name === "createdAt")).toMatchObject({
    dataType: "timestamp",
  });

  const category = ir.tables.find((t) => t.name === "Category")!;
  expect(category.columns.map((c) => c.name)).toEqual(["id", "name", "slug"]);

  const post = ir.tables.find((t) => t.name === "Post")!;
  expect(post.columns.map((c) => c.name)).toEqual([
    "id",
    "authorId",
    "categoryId",
    "title",
    "slug",
    "content",
    "status",
    "publishedAt",
    "createdAt",
    "updatedAt",
  ]);
  expect(post.columns.find((c) => c.name === "publishedAt")).toMatchObject({
    dataType: "timestamp",
    nullable: true,
  });
  expect(post.columns.find((c) => c.name === "authorId")).toMatchObject({
    references: { table: "User", column: "id" },
  });
});
