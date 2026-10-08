import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("adds distributed in-flight runs and capped GLM slots", () => {
  const sql = readFileSync(
    "supabase/migrations/0004_generation_concurrency.sql",
    "utf8",
  );
  expect(sql).toContain("generation_inflight");
  expect(sql).toContain("glm_slots");
  expect(sql).toContain("try_acquire_generation_inflight");
  expect(sql).toContain("try_acquire_glm_slot");
  expect(sql).toContain("FOR UPDATE SKIP LOCKED");
  expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
  expect(sql).toContain("service_role");
});
