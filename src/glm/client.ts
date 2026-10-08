import { copy } from "../config/copy";
import { limits } from "../config/limits";
import { acceptModelJson } from "../gemini/accept";

export class ModelQuotaError extends Error {
  constructor(delayMs: number) {
    super(copy.modelQuota(delayMs));
    this.name = "ModelQuotaError";
  }
}

type IrColumn = {
  name?: unknown;
  dataType?: unknown;
  nullable?: unknown;
};

function jsonSchemaType(dataType: string): string {
  if (dataType === "int") {
    return "integer";
  }
  if (dataType === "numeric") {
    return "number";
  }
  if (dataType === "bool") {
    return "boolean";
  }
  return "string";
}

function outputSchemaHint(irJson: string): string {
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
    properties[column.name] = { type: jsonSchemaType(column.dataType) };
    if (column.nullable !== true) {
      required.push(column.name);
    }
  }

  const rowItems: Record<string, unknown> = { type: "object" };
  if (Object.keys(properties).length > 0) {
    rowItems.properties = properties;
    if (required.length > 0) {
      rowItems.required = required;
    }
  }

  const rows: Record<string, unknown> = {
    type: "array",
    items: rowItems,
  };
  if (rowCount !== null) {
    rows.minItems = rowCount;
    rows.maxItems = rowCount;
  }

  const schema = {
    type: "object",
    properties: {
      table: { type: "string" },
      rows,
    },
    required: ["table", "rows"],
  };

  return JSON.stringify(schema);
}

function chatEndpoint(baseUrl: string): string {
  return `${baseUrl.replace(/\/$/, "")}/chat/completions`;
}

function requestBody(model: string, irJson: string, maxTokens: number): string {
  const schemaHint = outputSchemaHint(irJson);
  return JSON.stringify({
    model,
    messages: [
      {
        role: "system",
        content: `Return only JSON matching: ${schemaHint}`,
      },
      { role: "user", content: irJson },
    ],
    temperature: limits.glmTemperature,
    max_tokens: maxTokens,
    response_format: { type: "json_object" },
  });
}

function modelText(payload: unknown): string {
  if (typeof payload !== "object" || payload === null) {
    return "";
  }

  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices)) {
    return "";
  }

  const message = (
    choices[0] as { message?: { content?: unknown } } | undefined
  )?.message;
  return typeof message?.content === "string" ? message.content : "";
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
  baseUrl: string,
  model: string,
  irJson: string,
  maxTokens: number,
  fetchImpl: typeof fetch,
  abortMs: number,
  signal?: AbortSignal,
): Promise<Response> {
  return fetchImpl(chatEndpoint(baseUrl), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: requestBody(model, irJson, maxTokens),
    signal: callSignal(abortMs, signal),
  });
}

export async function generateTable(input: {
  apiKey: string;
  baseUrl: string;
  model: string;
  irJson: string;
  fetchImpl: typeof fetch;
  signal?: AbortSignal;
  abortMs?: number;
  maxTokens?: number;
}): Promise<string> {
  const abortMs = input.abortMs ?? limits.glmAbortMs;
  const maxTokens = input.maxTokens ?? limits.glmMaxOutputTokens;
  throwIfAborted(input.signal);
  let response = await postTable(
    input.apiKey,
    input.baseUrl,
    input.model,
    input.irJson,
    maxTokens,
    input.fetchImpl,
    abortMs,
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
      input.baseUrl,
      input.model,
      input.irJson,
      maxTokens,
      input.fetchImpl,
      abortMs,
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
