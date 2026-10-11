import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { acceptModelJson } from "./accept";

export class ModelQuotaError extends Error {
  constructor(delayMs: number) {
    super(copy.modelQuota(delayMs));
    this.name = "ModelQuotaError";
  }
}

const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${limits.model}:generateContent`;

type ModelPart = { text?: string; thought?: boolean };

type IrColumn = {
  name?: unknown;
  dataType?: unknown;
  nullable?: unknown;
};

function geminiType(dataType: string): string {
  if (dataType === "int") {
    return "INTEGER";
  }
  if (dataType === "numeric") {
    return "NUMBER";
  }
  if (dataType === "bool") {
    return "BOOLEAN";
  }
  return "STRING";
}

function responseSchema(irJson: string): {
  type: "OBJECT";
  properties: {
    table: { type: "STRING" };
    rows: Record<string, unknown>;
  };
  required: ["table", "rows"];
} {
  let columns: IrColumn[] = [];
  let rowCount: number | null = null;

  try {
    const parsed = JSON.parse(irJson) as { columns?: unknown; rows?: unknown };
    if (Array.isArray(parsed.columns)) {
      columns = parsed.columns as IrColumn[];
    }
    if (
      typeof parsed.rows === "number" &&
      Number.isInteger(parsed.rows) &&
      parsed.rows > 0
    ) {
      rowCount = parsed.rows;
    }
  } catch {
    columns = [];
  }

  const properties: Record<string, { type: string }> = {};
  const required: string[] = [];
  for (const column of columns) {
    if (
      typeof column.name !== "string" ||
      typeof column.dataType !== "string"
    ) {
      continue;
    }
    properties[column.name] = { type: geminiType(column.dataType) };
    if (column.nullable !== true) {
      required.push(column.name);
    }
  }

  const items: Record<string, unknown> = { type: "OBJECT" };
  if (Object.keys(properties).length > 0) {
    items.properties = properties;
    if (required.length > 0) {
      items.required = required;
    }
  }

  const rows: Record<string, unknown> = { type: "ARRAY", items };
  if (rowCount !== null) {
    rows.minItems = rowCount;
    rows.maxItems = rowCount;
  }

  return {
    type: "OBJECT",
    properties: {
      table: { type: "STRING" },
      rows,
    },
    required: ["table", "rows"],
  };
}

function requestBody(irJson: string, maxTokens: number): string {
  return JSON.stringify({
    systemInstruction: {
      parts: [{ text: "Return only the JSON value." }],
    },
    contents: [{ parts: [{ text: irJson }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: limits.temperature,
      maxOutputTokens: maxTokens,
      responseSchema: responseSchema(irJson),
      thinkingConfig: {
        thinkingLevel: limits.thinkingLevel,
        includeThoughts: false,
      },
    },
  });
}

function modelText(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "";
  }

  const candidates = (payload as { candidates?: unknown }).candidates;
  if (!Array.isArray(candidates)) {
    return "";
  }

  const content = (
    candidates[0] as { content?: { parts?: ModelPart[] } } | undefined
  )?.content;
  const parts = content?.parts ?? [];

  return parts
    .filter((part) => part.thought !== true && typeof part.text === "string")
    .map((part) => part.text ?? "")
    .join("");
}

function headerDelayMs(header: string | null): number | null {
  if (header === null) {
    return null;
  }
  const seconds = Number(header);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return 0;
  }
  return seconds * 1000;
}

function delaySeconds(value: string): number | null {
  const match = /^(\d+(?:\.\d+)?)s$/.exec(value.trim());
  if (!match) {
    return null;
  }
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return null;
  }
  return seconds * 1000;
}

export function retryDelayMs(header: string | null, body: string): number {
  const fromHeader = headerDelayMs(header);
  if (fromHeader !== null) {
    return fromHeader;
  }

  try {
    const parsed = JSON.parse(body) as {
      error?: { details?: { retryDelay?: unknown }[] };
    };
    const details = parsed.error?.details ?? [];
    for (const detail of details) {
      if (typeof detail.retryDelay === "string") {
        const delay = delaySeconds(detail.retryDelay);
        if (delay !== null) {
          return delay;
        }
      }
    }
  } catch {
    return 0;
  }

  return 0;
}

function callSignal(abortMs: number, caller?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(abortMs);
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

async function postTable(
  apiKey: string,
  irJson: string,
  maxTokens: number,
  abortMs: number,
  fetchImpl: typeof fetch,
  signal?: AbortSignal,
): Promise<Response> {
  return fetchImpl(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: requestBody(irJson, maxTokens),
    signal: callSignal(abortMs, signal),
  });
}

export async function generateTable(input: {
  apiKey: string;
  irJson: string;
  fetchImpl: typeof fetch;
  signal?: AbortSignal;
  abortMs?: number;
  maxTokens?: number;
}): Promise<string> {
  const abortMs = input.abortMs ?? limits.geminiAbortMs;
  const maxTokens = input.maxTokens ?? limits.maxOutputTokens;
  throwIfAborted(input.signal);
  let response = await postTable(
    input.apiKey,
    input.irJson,
    maxTokens,
    abortMs,
    input.fetchImpl,
    input.signal,
  );

  if (response.status === 429 || response.status === 503) {
    const delay = retryDelayMs(
      response.headers.get("retry-after"),
      await response.text(),
    );
    if (response.status === 429 && delay >= abortMs) {
      throw new ModelQuotaError(delay);
    }
    if (delay >= abortMs) {
      throw new Error("model request failed");
    }
    await waitForRetry(delay, input.signal);
    response = await postTable(
      input.apiKey,
      input.irJson,
      maxTokens,
      abortMs,
      input.fetchImpl,
      input.signal,
    );
  }

  if (response.status === 429) {
    const delay = retryDelayMs(
      response.headers.get("retry-after"),
      await response.text(),
    );
    throw new ModelQuotaError(delay);
  }

  if (!response.ok) {
    throw new Error("model request failed");
  }

  const text = modelText(await response.json());
  acceptModelJson(text);
  return text;
}
