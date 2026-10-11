import { getCloudflareContext } from "@opennextjs/cloudflare";

import { createMemoryCache, type SemanticCache } from "./cache";
import { createKvCache } from "./kv-cache";

let memoryFallback: SemanticCache | null = null;

export async function resolveSemanticCache(): Promise<SemanticCache> {
  try {
    const { env } = getCloudflareContext();
    const kv = env.SEMANTIC_CACHE;
    if (kv) {
      return createKvCache(kv);
    }
  } catch {
    // Node dev / tests — fall back to in-memory cache.
  }
  if (!memoryFallback) {
    memoryFallback = createMemoryCache();
  }
  return memoryFallback;
}
