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
