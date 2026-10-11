import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("adds nullable LLM cost columns to generation_history", () => {
  const sql = readFileSync(
    "supabase/migrations/0006_cost_tracking.sql",
    "utf8",
  );
  expect(sql).toContain("generation_history");
  expect(sql).toContain("prompt_tokens");
  expect(sql).toContain("completion_tokens");
  expect(sql).toContain("cost_usd");
  expect(sql).toContain("IF NOT EXISTS");
  expect(sql.toLowerCase()).not.toContain("drop table");
});
