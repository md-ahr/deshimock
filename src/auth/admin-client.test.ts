import { expect, it } from "vitest";

import { createSupabaseAdmin } from "./admin-client";

it("returns null when service role env is missing", () => {
  expect(createSupabaseAdmin()).toBeNull();
});
