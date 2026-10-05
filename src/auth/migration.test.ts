import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("enables RLS, limits writes to insert, and copies new auth users", () => {
  const sql = readFileSync("supabase/migrations/0001_deshimock.sql", "utf8");
  expect(sql).toContain("ENABLE ROW LEVEL SECURITY");
  expect(sql).toContain("user_schemas");
  expect(sql).toContain("generation_history");
  expect(sql).toContain("auth.uid() = user_id");
  expect(sql).toContain("auth.uid() = id");
  expect(sql).toContain("handle_new_user");
  expect(sql).toContain("raw_user_meta_data->>'name'");
  expect(sql.toLowerCase()).not.toContain("for update");
  expect(sql.toLowerCase()).not.toContain("for delete");
  expect(sql.toLowerCase()).not.toContain("execute_sql");
});
