import type { SchemaIr } from "../schema/ir";

import type { Semantic } from "./types";

export interface ColumnSemantics {
  column: string;
  semantic: Semantic;
}

export interface LLMProvider {
  classifyColumns(schema: SchemaIr): Promise<ColumnSemantics[]>;
}
