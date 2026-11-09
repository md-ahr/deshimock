import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("drops unused region column and legacy slot concurrency artifacts", () => {
  const sql = readFileSync(
    "supabase/migrations/0007_supabase_cleanup.sql",
    "utf8",
  );
  expect(sql).toContain("generation_history");
  expect(sql).toContain("DROP COLUMN IF EXISTS region");
  expect(sql).toContain("glm_slots");
  expect(sql).toContain("try_acquire_glm_slot");
  expect(sql).toContain("release_glm_slot");
  expect(sql.toLowerCase()).not.toContain("drop table users");
});
