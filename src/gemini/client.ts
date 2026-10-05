import { limits } from "../config/limits";
import { acceptModelJson } from "./accept";

const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${limits.model}:generateContent`;

type ModelPart = { text?: string; thought?: boolean };

function requestBody(irJson: string): string {
  return JSON.stringify({
    systemInstruction: {
      parts: [{ text: "Return only the JSON value." }],
    },
    contents: [{ parts: [{ text: irJson }] }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: limits.temperature,
      maxOutputTokens: limits.maxOutputTokens,
      responseSchema: {
        type: "OBJECT",
        properties: {
          table: { type: "STRING" },
          rows: { type: "ARRAY", items: { type: "OBJECT" } },
        },
        required: ["table", "rows"],
      },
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

function retryDelayMs(response: Response): number {
  const header = response.headers.get("retry-after");
  if (header === null) {
    return 0;
  }
  const seconds = Number(header);
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return 0;
  }
  return seconds * 1000;
}

async function postTable(
  apiKey: string,
  irJson: string,
  fetchImpl: typeof fetch,
): Promise<Response> {
  return fetchImpl(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: requestBody(irJson),
    signal: AbortSignal.timeout(limits.geminiAbortMs),
  });
}

export async function generateTable(input: {
  apiKey: string;
  irJson: string;
  fetchImpl: typeof fetch;
}): Promise<string> {
  let response = await postTable(input.apiKey, input.irJson, input.fetchImpl);

  if (response.status === 429 || response.status === 503) {
    const delay = retryDelayMs(response);
    if (delay > 0) {
      await new Promise((resolve) => {
        setTimeout(resolve, delay);
      });
    }
    response = await postTable(input.apiKey, input.irJson, input.fetchImpl);
  }

  if (!response.ok) {
    throw new Error("model request failed");
  }

  const text = modelText(await response.json());
  acceptModelJson(text);
  return text;
}
