import { expect, it } from "vitest";

import { isConcurrencyMigrationMissing } from "./migration-missing";

it("detects missing generation_inflight RPCs", () => {
  expect(
    isConcurrencyMigrationMissing({
      message: "try_acquire_generation_inflight",
    }),
  ).toBe(true);
  expect(isConcurrencyMigrationMissing({ code: "PGRST202" })).toBe(true);
});

it("does not treat removed legacy slot errors as concurrency migration gaps", () => {
  expect(
    isConcurrencyMigrationMissing({ message: "try_acquire_glm_slot" }),
  ).toBe(false);
  expect(isConcurrencyMigrationMissing({ message: "glm_slots" })).toBe(false);
});
