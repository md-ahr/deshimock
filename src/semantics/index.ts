import { SEMANTICS, type Semantic } from "./types";

export type { Semantic } from "./types";
export { SEMANTICS } from "./types";
export { ClassificationSchema, SemanticSchema } from "./schema";

const semanticSet = new Set<string>(SEMANTICS);

export function isSemantic(value: string): value is Semantic {
  return semanticSet.has(value);
}
