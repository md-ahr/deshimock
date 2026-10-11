import { describe, expect, it, vi } from "vitest";

import { quotaTiers } from "../config/limits";

import { getUserQuota } from "./user-quota";

function mockSupabase(input: {
  tier?: string;
  count?: number;
}): Parameters<typeof getUserQuota>[0] {
  const from = vi.fn((table: string) => {
    if (table === "users") {
      return {
        select: () => ({
          eq: () => ({
            single: async () => ({
              data: { quota_tier: input.tier ?? "free" },
            }),
          }),
        }),
      };
    }
    if (table === "generation_history") {
      return {
        select: () => ({
          eq: () => ({
            gte: async () => ({ count: input.count ?? 0 }),
          }),
        }),
      };
    }
    throw new Error(`unexpected table ${table}`);
  });
  return { from } as unknown as Parameters<typeof getUserQuota>[0];
}

describe("getUserQuota", () => {
  it("returns free tier limits by default", async () => {
    const quota = await getUserQuota(mockSupabase({ count: 2 }), "user-1");
    expect(quota.tier).toBe("free");
    expect(quota.runsToday).toBe(2);
    expect(quota.limit).toBe(quotaTiers.free.runsPerDay);
    expect(quota.maxRowsPerTable).toBe(quotaTiers.free.maxRowsPerTable);
  });

  it("returns paid tier limits when set", async () => {
    const quota = await getUserQuota(
      mockSupabase({ tier: "paid", count: 10 }),
      "user-1",
    );
    expect(quota.tier).toBe("paid");
    expect(quota.limit).toBe(quotaTiers.paid.runsPerDay);
    expect(quota.maxRowsPerTable).toBe(quotaTiers.paid.maxRowsPerTable);
  });
});
