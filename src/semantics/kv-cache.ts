import { recordCacheMetric } from "./cache-metrics";
import type { SemanticCache } from "./cache";
import type { Semantic } from "./types";

export interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(
    key: string,
    value: string,
    options?: { expirationTtl?: number },
  ): Promise<void>;
}

const DEFAULT_TTL_SECONDS = 7 * 24 * 60 * 60;

function serialize(mappings: Map<string, Semantic>): string {
  return JSON.stringify(Array.from(mappings.entries()));
}

function deserialize(value: string): Map<string, Semantic> {
  const entries = JSON.parse(value) as [string, Semantic][];
  return new Map(entries);
}

export function createKvCache(kv: KVNamespace): SemanticCache {
  return {
    async get(hash) {
      try {
        const value = await kv.get(`semantic:${hash}`);
        if (!value) {
          recordCacheMetric("miss");
          return null;
        }
        recordCacheMetric("hit");
        return deserialize(value);
      } catch {
        recordCacheMetric("error");
        return null;
      }
    },
    async set(hash, mappings, ttlSeconds = DEFAULT_TTL_SECONDS) {
      try {
        await kv.put(`semantic:${hash}`, serialize(mappings), {
          expirationTtl: ttlSeconds,
        });
      } catch {
        recordCacheMetric("error");
      }
    },
  };
}
