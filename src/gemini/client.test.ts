import { expect, it, vi } from "vitest";
import { limits } from "../config/limits";
import { generateTable, retryDelayMs } from "./client";

it("reads the quota wait from a 429 body when Retry-After is absent", () => {
  const body = JSON.stringify({
    error: {
      message: "Please retry in 6.071s.",
      details: [{ retryDelay: "6s" }],
    },
  });
  expect(retryDelayMs(null, body)).toBe(6_000);
  expect(retryDelayMs("0", body)).toBe(0);
  expect(retryDelayMs("2", body)).toBe(2_000);
});

it("sends each column in the response schema", async () => {
  let body = "";
  const fetchImpl: typeof fetch = async (_url, init) => {
    body = String(init?.body);
    return Response.json({
      candidates: [
        {
          content: {
            parts: [{ text: '{"table":"customers","rows":[]}' }],
          },
        },
      ],
    });
  };

  await generateTable({
    apiKey: "server-gemini",
    irJson: JSON.stringify({
      name: "customers",
      columns: [
        {
          name: "name",
          dataType: "text",
          nullable: false,
          primaryKey: false,
          references: null,
        },
        {
          name: "district",
          dataType: "text",
          nullable: false,
          primaryKey: false,
          references: null,
        },
      ],
      rows: 2,
      parentKeys: {},
    }),
    fetchImpl,
  });

  const rowItems =
    JSON.parse(body).generationConfig.responseSchema.properties.rows.items;
  expect(rowItems.properties).toEqual({
    name: { type: "STRING" },
    district: { type: "STRING" },
  });
  expect(rowItems.required).toEqual(["name", "district"]);
  expect(
    JSON.parse(body).generationConfig.responseSchema.properties.rows.minItems,
  ).toBe(2);
  expect(
    JSON.parse(body).generationConfig.responseSchema.properties.rows.maxItems,
  ).toBe(2);
});

it("fails a quota retry instead of sleeping past the call budget", async () => {
  vi.useFakeTimers();
  try {
    let calls = 0;
    const pending = generateTable({
      apiKey: "server-gemini",
      irJson: '{"table":"employees"}',
      fetchImpl: async () => {
        calls += 1;
        return new Response(
          JSON.stringify({
            error: { details: [{ retryDelay: "66896s" }] },
          }),
          { status: 429 },
        );
      },
    });
    const settled = pending.then(
      () => ({ status: "resolved" as const, message: "" }),
      (error: unknown) => ({
        status: "rejected" as const,
        message: error instanceof Error ? error.message : "",
      }),
    );

    await vi.advanceTimersByTimeAsync(0);

    const outcome = await Promise.race([
      settled,
      Promise.resolve("pending" as const),
    ]);
    expect(calls).toBe(1);
    expect(outcome).toMatchObject({
      status: "rejected",
      message: "The model quota is used up. Try again in about 19 hours.",
    });
  } finally {
    vi.useRealTimers();
  }
});

it("aborts the model fetch when the caller aborts", async () => {
  const controller = new AbortController();
  const fetchImpl: typeof fetch = (_url, init) =>
    new Promise((_resolve, reject) => {
      const signal = init?.signal;
      if (!signal) {
        reject(new Error("missing signal"));
        return;
      }
      if (signal.aborted) {
        reject(signal.reason);
        return;
      }
      signal.addEventListener("abort", () => reject(signal.reason), {
        once: true,
      });
    });

  const pending = generateTable({
    apiKey: "server-gemini",
    irJson: '{"table":"employees"}',
    fetchImpl,
    signal: controller.signal,
  });
  controller.abort();

  await expect(pending).rejects.toThrow();
});

it("stops the retry wait when the caller aborts", async () => {
  const controller = new AbortController();
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    return new Response("busy", {
      status: 429,
      headers: { "retry-after": "60" },
    });
  };

  const pending = generateTable({
    apiKey: "server-gemini",
    irJson: '{"table":"employees"}',
    fetchImpl,
    signal: controller.signal,
  });
  controller.abort();

  await expect(pending).rejects.toThrow();
  expect(calls).toBe(1);
});

it("retries one 429 and returns the JSON text", async () => {
  const attempts: RequestInit[] = [];
  const fetchImpl: typeof fetch = async (_url, init) => {
    attempts.push(init!);
    if (attempts.length === 1) {
      return new Response("busy", {
        status: 429,
        headers: { "retry-after": "0" },
      });
    }
    return Response.json({
      candidates: [
        {
          content: {
            parts: [{ text: '{"table":"employees","rows":[]}' }],
          },
        },
      ],
    });
  };
  const text = await generateTable({
    apiKey: "server-gemini",
    irJson: '{"table":"employees"}',
    fetchImpl,
  });
  expect(text).toBe('{"table":"employees","rows":[]}');
  expect(attempts).toHaveLength(2);
  const body = JSON.parse(String(attempts[0]!.body));
  expect(body.generationConfig.maxOutputTokens).toBe(limits.maxOutputTokens);
  expect(body.generationConfig.temperature).toBe(0);
  expect(JSON.stringify(body)).not.toContain("CREATE TABLE");
});
