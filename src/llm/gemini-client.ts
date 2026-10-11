import { GoogleGenAI } from "@google/genai";
import type { ZodType } from "zod";

import { readServerEnv } from "../config/env";
import { limits } from "../config/limits";
import { ClassificationSchema } from "../semantics/schema";
import { SEMANTICS } from "../semantics/types";

import type { TokenUsage } from "../monitoring/cost";

import type {
  ClassifyColumnInput,
  ClassificationResult,
  LLMProvider,
} from "./provider";

export type GenerateContentResult<T> = {
  value: T;
  usage: TokenUsage;
};

export const GEMINI_REQUEST_ABORT_MS = 10_000;
export const GEMINI_MAX_OUTPUT_TOKENS = 2048;

function headerDelayMs(header: string | null): number {
  if (header === null) {
    return 0;
  }
  const seconds = Number(header);
  if (!Number.isFinite(seconds) || seconds < 0) {
    return 0;
  }
  return seconds * 1000;
}

export function retryDelayMs(header: string | null): number {
  return headerDelayMs(header);
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw signal.reason;
  }
}

async function waitForRetry(
  delay: number,
  signal?: AbortSignal,
): Promise<void> {
  throwIfAborted(signal);
  if (delay <= 0) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delay);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal?.reason);
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function requestSignal(caller?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(GEMINI_REQUEST_ABORT_MS);
  if (!caller) {
    return timeout;
  }

  const controller = new AbortController();
  const abortFrom = (signal: AbortSignal) => {
    if (!controller.signal.aborted) {
      controller.abort(signal.reason);
    }
  };
  for (const signal of [timeout, caller]) {
    if (signal.aborted) {
      abortFrom(signal);
      return controller.signal;
    }
    signal.addEventListener("abort", () => abortFrom(signal), { once: true });
  }
  return controller.signal;
}

function fetchWithRetry(baseFetch: typeof fetch): typeof fetch {
  return async (input, init) => {
    let response = await baseFetch(input, init);
    if (response.status === 429 || response.status === 503) {
      const delay = retryDelayMs(response.headers.get("retry-after"));
      await waitForRetry(delay, init?.signal ?? undefined);
      response = await baseFetch(input, init);
    }
    return response;
  };
}

function responseJsonSchema(schema: ZodType): unknown {
  const payload = schema.toJSONSchema();
  if (typeof payload === "object" && payload !== null && "$schema" in payload) {
    const rest = { ...(payload as Record<string, unknown>) };
    delete rest.$schema;
    return rest;
  }
  return payload;
}

export function buildClassificationPrompt(
  columns: ClassifyColumnInput[],
): string {
  const keys = columns.map((entry) => `${entry.table}.${entry.column}`);
  return JSON.stringify({
    task: "Classify each column into exactly one semantic type.",
    rules: [
      "Use only semantic values from allowedSemantics.",
      "Return mappings keyed by table.column (see keys).",
      "Every key must appear exactly once in mappings.",
    ],
    allowedSemantics: SEMANTICS,
    keys,
    columns,
    responseShape: { mappings: { "table.column": "semantic" } },
  });
}

export type GeminiProviderOptions = {
  apiKey?: string;
  fetchImpl?: typeof fetch;
};

export class GeminiProvider implements LLMProvider {
  private readonly apiKey: string | undefined;
  private readonly fetchImpl: typeof fetch | undefined;

  constructor(options: GeminiProviderOptions = {}) {
    this.apiKey = options.apiKey;
    this.fetchImpl = options.fetchImpl;
  }

  async classifyColumns(
    columns: ClassifyColumnInput[],
  ): Promise<ClassificationResult> {
    if (columns.length === 0) {
      return { mappings: {} };
    }

    const apiKey = this.apiKey ?? readServerEnv(process.env).GEMINI_API_KEY;
    const prompt = buildClassificationPrompt(columns);

    const { value, usage } = await generateContent({
      apiKey,
      prompt,
      schema: ClassificationSchema,
      fetchImpl: this.fetchImpl,
    });
    return { mappings: value.mappings, usage };
  }
}

export async function generateContent<T>(input: {
  apiKey: string;
  prompt: string;
  schema: ZodType<T>;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): Promise<GenerateContentResult<T>> {
  throwIfAborted(input.signal);
  const fetchImpl = fetchWithRetry(input.fetchImpl ?? fetch);
  const ai = new GoogleGenAI({
    apiKey: input.apiKey,
    httpOptions: {
      fetch: fetchImpl,
      retryOptions: { attempts: 1 },
    },
  });

  const response = await ai.models.generateContent({
    model: limits.model,
    contents: input.prompt,
    config: {
      temperature: 0,
      maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
      responseMimeType: "application/json",
      responseJsonSchema: responseJsonSchema(input.schema),
      abortSignal: requestSignal(input.signal),
    },
  });

  const text = response.text ?? "";
  const usage: TokenUsage = {
    promptTokens: response.usageMetadata?.promptTokenCount ?? 0,
    completionTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
  };
  return {
    value: input.schema.parse(JSON.parse(text)),
    usage,
  };
}
