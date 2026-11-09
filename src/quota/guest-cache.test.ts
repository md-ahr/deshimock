import { expect, it } from "vitest";

import {
  clearGuestRunCache,
  getGuestCachedRun,
  guestRunCacheKey,
  setGuestCachedRun,
} from "./guest-cache";

it("reuses output for the same guest, schema fingerprint, and row count", () => {
  clearGuestRunCache();
  const guestId = "550e8400-e29b-41d4-a716-446655440000";
  const source = "CREATE TABLE employees (id INT PRIMARY KEY, name TEXT);";
  const key = guestRunCacheKey(guestId, source, 20);

  expect(getGuestCachedRun(guestId, source, 20)).toBeNull();

  setGuestCachedRun(guestId, source, 20, {
    rows: { employees: [{ id: 1, name: "A" }] },
    sql: "INSERT...",
    json: "{}",
    csv: { employees: "id,name\n1,A" },
  });

  const hit = getGuestCachedRun(guestId, source, 20);
  expect(hit?.sql).toBe("INSERT...");
  expect(guestRunCacheKey(guestId, source, 20)).toBe(key);

  expect(getGuestCachedRun(guestId, source, 21)).toBeNull();
  expect(getGuestCachedRun("other-guest", source, 20)).toBeNull();
});
