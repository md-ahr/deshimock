import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { historyDeleteDialog, schemaStillReferenced } from "./history-delete";

it("keeps a shared schema when another live run still uses it", () => {
  const rows = [
    {
      id: "old",
      userSchemaId: "schema-1",
      removedAt: null,
    },
    {
      id: "kept",
      userSchemaId: "schema-1",
      removedAt: null,
    },
  ];
  expect(
    schemaStillReferenced(rows, { id: "old", userSchemaId: "schema-1" }),
  ).toBe(true);
  expect(
    schemaStillReferenced(
      [
        { id: "old", userSchemaId: "schema-1", removedAt: null },
        {
          id: "gone",
          userSchemaId: "schema-1",
          removedAt: "2026-10-06T07:18:00.000Z",
        },
      ],
      { id: "old", userSchemaId: "schema-1" },
    ),
  ).toBe(false);
});

it("confirms delete in a dialog, not window.confirm", () => {
  expect(historyDeleteDialog()).toEqual({
    title: "Delete this saved run?",
    description: "This cannot be undone.",
    cancel: "Cancel",
    confirm: "Delete",
  });

  const button = readFileSync("components/history-delete-button.tsx", "utf8");
  expect(button).toContain("AlertDialog");
  expect(button).toContain("historyDeleteDialog");
  expect(button).not.toContain("window.confirm");
  expect(button).toContain("notifyAction");
  expect(button).toContain("historyDeleted");

  const history = readFileSync("src/ui/history.ts", "utf8");
  expect(history).toContain("schemaStillReferenced");
});
