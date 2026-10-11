import type { TokenUsage } from "../monitoring/cost";
import { emptyUsage } from "../monitoring/cost";
import type { ClassifyColumnInput, LLMProvider } from "../llm/provider";
import type { ColumnIr } from "../schema/ir";

import { ClassificationSchema } from "./schema";
import type { Semantic } from "./types";

export async function classifyWithLlm(
  provider: LLMProvider,
  columns: Array<{ table: string; column: ColumnIr }>,
): Promise<{ mappings: Map<string, Semantic>; usage: TokenUsage }> {
  if (columns.length === 0) {
    return { mappings: new Map(), usage: emptyUsage() };
  }

  const payload: ClassifyColumnInput[] = columns.map((entry) => ({
    table: entry.table,
    column: entry.column.name,
    type: entry.column.dataType,
    nullable: entry.column.nullable,
  }));

  const result = await provider.classifyColumns(payload);
  const parsed = ClassificationSchema.parse(result);
  const usage = result.usage ?? emptyUsage();

  return {
    mappings: new Map(Object.entries(parsed.mappings)),
    usage,
  };
}
