import { describe, expect, it, vi } from "vitest";

import { resetCacheMetrics, cacheMetricSnapshot } from "./cache-metrics";
import { createKvCache } from "./kv-cache";

describe("createKvCache", () => {
  it("round-trips semantic mappings with TTL", async () => {
    resetCacheMetrics();
    const store = new Map<string, string>();
    const putOptions: { expirationTtl?: number }[] = [];
    const kv = {
      get: vi.fn(async (key: string) => store.get(key) ?? null),
      put: vi.fn(
        async (
          key: string,
          value: string,
          options?: { expirationTtl?: number },
        ) => {
          store.set(key, value);
          putOptions.push(options ?? {});
        },
      ),
    };
    const cache = createKvCache(kv);
    const mappings = new Map<string, "generic.text" | "bd.mobile">([
      ["users.phone", "bd.mobile"],
      ["users.name", "generic.text"],
    ]);

    await cache.set("abc", mappings, 3600);
    expect(kv.put).toHaveBeenCalledWith(
      "semantic:abc",
      JSON.stringify([
        ["users.phone", "bd.mobile"],
        ["users.name", "generic.text"],
      ]),
      { expirationTtl: 3600 },
    );

    const loaded = await cache.get("abc");
    expect(loaded).toEqual(mappings);
    expect(cacheMetricSnapshot().hit).toBe(1);
  });

  it("records a miss when the key is absent", async () => {
    resetCacheMetrics();
    const cache = createKvCache({
      get: async () => null,
      put: async () => {},
    });
    expect(await cache.get("missing")).toBeNull();
    expect(cacheMetricSnapshot().miss).toBe(1);
  });
});
