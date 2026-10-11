import type { Semantic } from "./types";

export interface SemanticCache {
  get(hash: string): Promise<Map<string, Semantic> | null>;
  set(
    hash: string,
    mappings: Map<string, Semantic>,
    ttl?: number,
  ): Promise<void>;
}

const DEFAULT_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function createMemoryCache(): SemanticCache {
  const store = new Map<
    string,
    { mappings: Map<string, Semantic>; expires: number }
  >();

  return {
    async get(hash) {
      const entry = store.get(hash);
      if (!entry) return null;
      if (Date.now() > entry.expires) {
        store.delete(hash);
        return null;
      }
      return new Map(entry.mappings);
    },
    async set(hash, mappings, ttl = DEFAULT_TTL_MS) {
      store.set(hash, {
        mappings: new Map(mappings),
        expires: Date.now() + ttl,
      });
    },
  };
}

let defaultCache: SemanticCache | null = null;

export function getDefaultSemanticCache(): SemanticCache {
  if (!defaultCache) {
    defaultCache = createMemoryCache();
  }
  return defaultCache;
}
