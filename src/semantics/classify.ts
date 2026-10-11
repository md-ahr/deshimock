import type { LLMProvider } from "../llm/provider";
import type { SchemaIr } from "../schema/ir";

import { type SemanticCache, getDefaultSemanticCache } from "./cache";
import { classifyWithHeuristics } from "./classify-heuristic";
import { classifyWithLlm } from "./classify-llm";
import { computeSchemaHash } from "./hash";
import type { Semantic } from "./types";
import { validateClassification } from "./validate-classification";

function logCacheEvent(event: "hit" | "miss", hash: string): void {
  if (process.env.NODE_ENV === "development") {
    process.stderr.write(
      `[semantic-cache] ${event} hash=${hash.slice(0, 8)}\n`,
    );
  }
}

export async function classifySchema(
  provider: LLMProvider,
  schema: SchemaIr,
  cache: SemanticCache = getDefaultSemanticCache(),
): Promise<Map<string, Semantic>> {
  const hash = await computeSchemaHash(schema);
  const cached = await cache.get(hash);
  if (cached) {
    logCacheEvent("hit", hash);
    return cached;
  }

  logCacheEvent("miss", hash);

  const { mappings, needsLlm } = classifyWithHeuristics(schema);
  const result = new Map<string, Semantic>(Object.entries(mappings));

  if (needsLlm.length > 0) {
    const llmMappings = await classifyWithLlm(provider, needsLlm);
    for (const [key, semantic] of llmMappings) {
      result.set(key, semantic);
    }
  }

  if (!validateClassification(schema, result)) {
    throw new Error("Invalid semantic classification");
  }

  await cache.set(hash, result);
  return result;
}
