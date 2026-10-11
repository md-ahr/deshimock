import { limits } from "../config/limits";

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
}

const GEMINI_PRICING: Record<
  string,
  { promptPer1k: number; completionPer1k: number }
> = {
  "gemini-2.0-flash-lite": {
    promptPer1k: 0.000075,
    completionPer1k: 0.0003,
  },
};

export function calculateCost(model: string, usage: TokenUsage): number {
  const pricing = GEMINI_PRICING[model];
  if (!pricing) {
    return 0;
  }
  return (
    (usage.promptTokens / 1000) * pricing.promptPer1k +
    (usage.completionTokens / 1000) * pricing.completionPer1k
  );
}

export function calculateRunCost(usage: TokenUsage): number {
  return calculateCost(limits.model, usage);
}

export function mergeUsage(left: TokenUsage, right: TokenUsage): TokenUsage {
  return {
    promptTokens: left.promptTokens + right.promptTokens,
    completionTokens: left.completionTokens + right.completionTokens,
  };
}

export const emptyUsage = (): TokenUsage => ({
  promptTokens: 0,
  completionTokens: 0,
});
