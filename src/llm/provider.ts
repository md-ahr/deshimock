import type { Semantic } from "../semantics/types";

export type ClassifyColumnInput = {
  table: string;
  column: string;
  type: string;
  nullable: boolean;
};

export type LlmTokenUsage = {
  promptTokens: number;
  completionTokens: number;
};

export type ClassificationResult = {
  mappings: Record<string, Semantic>;
  usage?: LlmTokenUsage;
};

export interface LLMProvider {
  classifyColumns(
    columns: ClassifyColumnInput[],
  ): Promise<ClassificationResult>;
}
