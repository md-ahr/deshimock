import { GeminiProvider } from "./gemini-client";
import type { LLMProvider } from "./provider";

export type {
  ClassifyColumnInput,
  ClassificationResult,
  LLMProvider,
} from "./provider";
export {
  GEMINI_MAX_OUTPUT_TOKENS,
  GEMINI_REQUEST_ABORT_MS,
  GeminiProvider,
  buildClassificationPrompt,
  generateContent,
  retryDelayMs,
} from "./gemini-client";
export type { ClassificationMappings, Semantic } from "./types";
export { LlmResponseError, SEMANTICS, isModelTimeoutError } from "./types";

export function createProvider(name: "gemini"): LLMProvider {
  if (name === "gemini") {
    return new GeminiProvider();
  }
  throw new Error(`Unknown LLM provider: ${name}`);
}
