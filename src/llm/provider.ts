import type { Semantic } from "../semantics/types";

export type ClassifyColumnInput = {
  table: string;
  column: string;
  type: string;
  nullable: boolean;
};

export type ClassificationResult = {
  mappings: Record<string, Semantic>;
};

export interface LLMProvider {
  classifyColumns(
    columns: ClassifyColumnInput[],
  ): Promise<ClassificationResult>;
}
