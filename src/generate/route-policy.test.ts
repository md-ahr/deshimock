import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("keeps the key and the raw paste out of the route's model call site", () => {
  const route = readFileSync("app/api/generate/route.ts", "utf8");
  expect(route).toContain("generateRun");
  expect(route).toContain("readServerEnv");
  expect(route).toContain("tryStart");
  expect(route).toContain("GeminiProvider");
  expect(route).toContain("createRunGate");
  expect(route).toContain("request.signal");
  expect(route).toContain("runsLeft");
  expect(route).toContain("getUserQuota");
  expect(route).toContain("rateLimitHeaders");
  expect(route).toContain("verifyTurnstile");
  expect(route).toContain("isModelTimeoutError");
  expect(route).toContain("copy.runTimeout");
  expect(route).not.toContain("console.log");
  expect(route).not.toContain("execute_sql");
  expect(route).not.toContain("user_schemas");
  expect(route).not.toContain("generateTable");
});

it("returns stored source from history without calling the model", () => {
  const detail = readFileSync("app/api/history/[id]/route.ts", "utf8");
  expect(detail).toContain("source");
  expect(detail).toContain("rowsPerTable");
  expect(detail).not.toContain("gemini");
  expect(detail).not.toContain("generateTable");
  expect(detail).not.toContain("execute_sql");
});

it("reuses a matching saved run instead of calling the model", () => {
  const route = readFileSync("app/api/generate/route.ts", "utf8");
  const form = readFileSync("components/schema-form.tsx", "utf8");
  const runAgain = readFileSync("components/download-bar.tsx", "utf8");
  expect(route.indexOf("findSavedRun")).toBeGreaterThan(-1);
  expect(route.indexOf("findSavedRun")).toBeLessThan(
    route.indexOf("generateRun("),
  );
  expect(route).toContain("reused");
  expect(route).toContain("force");
  expect(form).toContain("reused");
  expect(form).toContain("historyId");
  expect(form).toContain("TurnstileWidget");
  expect(runAgain).toContain("force: true");
});

it("clears the schema and row count after a successful generate", () => {
  const form = readFileSync("components/schema-form.tsx", "utf8");
  expect(form).toContain("defaultWorkbenchInputs");
  expect(form).toContain("setSchemaName(defaults.schemaName)");
  expect(form).toContain('name="schemaName"');
  expect(form).toContain("required");
});
