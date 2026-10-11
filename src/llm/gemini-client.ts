import { GoogleGenAI } from "@google/genai";
import type { ZodType } from "zod";

import { limits } from "../config/limits";
import type { SchemaIr } from "../schema/ir";

import type { ColumnSemantics, LLMProvider } from "./provider";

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

export class GeminiProvider implements LLMProvider {
  async classifyColumns(schema: SchemaIr): Promise<ColumnSemantics[]> {
    void schema;
    return [];
  }
}

export async function generateContent<T>(input: {
  apiKey: string;
  prompt: string;
  schema: ZodType<T>;
  fetchImpl?: typeof fetch;
  signal?: AbortSignal;
}): Promise<T> {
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
  return input.schema.parse(JSON.parse(text));
}
