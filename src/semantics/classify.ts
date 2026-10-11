import type { TokenUsage } from "../monitoring/cost";
import { emptyUsage, mergeUsage } from "../monitoring/cost";
import type { LLMProvider } from "../llm/provider";
import type { SchemaIr } from "../schema/ir";

import { recordCacheMetric } from "./cache-metrics";
import { type SemanticCache, getDefaultSemanticCache } from "./cache";
import { resolveSemanticCache } from "./resolve-cache";
import { classifyWithHeuristics } from "./classify-heuristic";
import { classifyWithLlm } from "./classify-llm";
import { computeSchemaHash } from "./hash";
import type { Semantic } from "./types";
import { validateClassification } from "./validate-classification";

function logCacheEvent(event: "hit" | "miss", hash: string): void {
  recordCacheMetric(event);
  if (process.env.NODE_ENV === "development") {
    process.stderr.write(
      `[semantic-cache] ${event} hash=${hash.slice(0, 8)}\n`,
    );
  }
}

export async function resolveClassifyCache(): Promise<SemanticCache> {
  if (process.env.DESHIMOCK_DEPLOY_TARGET === "cloudflare") {
    return resolveSemanticCache();
  }
  return getDefaultSemanticCache();
}

export async function classifySchema(
  provider: LLMProvider,
  schema: SchemaIr,
  cache?: SemanticCache,
): Promise<{ semantics: Map<string, Semantic>; usage: TokenUsage }> {
  const activeCache = cache ?? (await resolveClassifyCache());
  const hash = await computeSchemaHash(schema);
  const cached = await activeCache.get(hash);
  if (cached) {
    logCacheEvent("hit", hash);
    return { semantics: cached, usage: emptyUsage() };
  }

  logCacheEvent("miss", hash);

  const { mappings, needsLlm } = classifyWithHeuristics(schema);
  const result = new Map<string, Semantic>(Object.entries(mappings));
  let usage = emptyUsage();

  if (needsLlm.length > 0) {
    const llmResult = await classifyWithLlm(provider, needsLlm);
    for (const [key, semantic] of llmResult.mappings) {
      result.set(key, semantic);
    }
    usage = mergeUsage(usage, llmResult.usage);
  }

  if (!validateClassification(schema, result)) {
    throw new Error("Invalid semantic classification");
  }

  await activeCache.set(hash, result);
  return { semantics: result, usage };
}
