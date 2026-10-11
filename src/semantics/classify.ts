import type { LLMProvider } from "../llm/provider";
import type { SchemaIr } from "../schema/ir";

import { classifyWithHeuristics } from "./classify-heuristic";
import { classifyWithLlm } from "./classify-llm";
import type { Semantic } from "./types";

export async function classifySchema(
  provider: LLMProvider,
  schema: SchemaIr,
): Promise<Map<string, Semantic>> {
  const { mappings, needsLlm } = classifyWithHeuristics(schema);
  const result = new Map<string, Semantic>(Object.entries(mappings));

  if (needsLlm.length > 0) {
    const llmMappings = await classifyWithLlm(provider, needsLlm);
    for (const [key, semantic] of llmMappings) {
      result.set(key, semantic);
    }
  }

  return result;
}
