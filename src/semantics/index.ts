import { SEMANTICS, type Semantic } from "./types";

export type { Semantic } from "./types";
export { SEMANTICS } from "./types";
export { ClassificationSchema, SemanticSchema } from "./schema";
export { classifySchema } from "./classify";
export {
  createMemoryCache,
  getDefaultSemanticCache,
  type SemanticCache,
} from "./cache";
export { computeSchemaHash, normalizeIr } from "./hash";
export { classifyWithLlm } from "./classify-llm";
export {
  classifyColumnHeuristic,
  classifyWithHeuristics,
  columnKey,
} from "./classify-heuristic";

const semanticSet = new Set<string>(SEMANTICS);

export function isSemantic(value: string): value is Semantic {
  return semanticSet.has(value);
}
