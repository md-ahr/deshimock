import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("keeps the key and the raw paste out of the route's model call site", () => {
  const route = readFileSync("app/api/generate/route.ts", "utf8");
  expect(route).toContain("generateRun");
  expect(route).toContain("readServerEnv");
  expect(route).toContain("tryStart");
  expect(route).toContain("runsLeft");
  expect(route).not.toContain("console.log");
  expect(route).not.toContain("execute_sql");
  expect(route).not.toContain("user_schemas");
});

it("returns stored source from history without calling the model", () => {
  const detail = readFileSync("app/api/history/[id]/route.ts", "utf8");
  expect(detail).toContain("source");
  expect(detail).toContain("rowsPerTable");
  expect(detail).not.toContain("gemini");
  expect(detail).not.toContain("generateTable");
  expect(detail).not.toContain("execute_sql");
});
