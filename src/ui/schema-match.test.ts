import { expect, it } from "vitest";
import { matchingSavedRun } from "./schema-match";

const source = `
CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
`;

const spaced = `
  CREATE TABLE employees ( id INTEGER PRIMARY KEY, name TEXT NOT NULL );
`;

it("reuses the newest kept run for the same schema and row count", () => {
  const match = matchingSavedRun(
    [
      {
        id: "old",
        source,
        rowsPerTable: 20,
        createdAt: "2026-10-05T00:00:00.000Z",
        removedAt: null,
      },
      {
        id: "new",
        source: spaced,
        rowsPerTable: 20,
        createdAt: "2026-10-05T01:00:00.000Z",
        removedAt: null,
      },
      {
        id: "other-rows",
        source,
        rowsPerTable: 5,
        createdAt: "2026-10-05T02:00:00.000Z",
        removedAt: null,
      },
      {
        id: "gone",
        source,
        rowsPerTable: 20,
        createdAt: "2026-10-05T03:00:00.000Z",
        removedAt: "2026-10-05T04:00:00.000Z",
      },
    ],
    { source, rowsPerTable: 20 },
    new Date("2026-10-06T00:00:00.000Z"),
  );
  expect(match?.id).toBe("new");
});
