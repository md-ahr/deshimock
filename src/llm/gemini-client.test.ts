import { expect, it, vi } from "vitest";
import { z } from "zod";

import {
  GEMINI_REQUEST_ABORT_MS,
  generateContent,
  retryDelayMs,
} from "./gemini-client";

const responseSchema = z.object({
  label: z.string(),
});

function geminiJson(text: string): Response {
  return Response.json({
    candidates: [{ content: { parts: [{ text }] } }],
  });
}

it("parses JSON through the zod schema", async () => {
  const fetchImpl: typeof fetch = async () =>
    geminiJson('{"label":"bd.mobile"}');

  const result = await generateContent({
    apiKey: "server-gemini",
    prompt: "classify",
    schema: responseSchema,
    fetchImpl,
  });

  expect(result.value).toEqual({ label: "bd.mobile" });
});

it("retries once after a 429 with Retry-After", async () => {
  vi.useFakeTimers();
  try {
    let calls = 0;
    const fetchImpl: typeof fetch = async () => {
      calls += 1;
      if (calls === 1) {
        return new Response("quota", {
          status: 429,
          headers: { "retry-after": "1" },
        });
      }
      return geminiJson('{"label":"ok"}');
    };

    const pending = generateContent({
      apiKey: "server-gemini",
      prompt: "classify",
      schema: responseSchema,
      fetchImpl,
    });
    await vi.advanceTimersByTimeAsync(1_000);
    const result = await pending;

    expect(calls).toBe(2);
    expect(result.value).toEqual({ label: "ok" });
  } finally {
    vi.useRealTimers();
  }
});

it("maps Retry-After seconds to milliseconds", () => {
  expect(retryDelayMs("2")).toBe(2_000);
  expect(retryDelayMs("0")).toBe(0);
  expect(retryDelayMs(null)).toBe(0);
});

it("fails when the call exceeds the timeout budget", async () => {
  const timeoutSpy = vi.spyOn(AbortSignal, "timeout").mockImplementation(() => {
    const controller = new AbortController();
    controller.abort(new DOMException("Timed out", "TimeoutError"));
    return controller.signal;
  });

  const fetchImpl: typeof fetch = (_url, init) =>
    new Promise<Response>((_resolve, reject) => {
      if (init?.signal?.aborted) {
        reject(init.signal.reason);
        return;
      }
      init?.signal?.addEventListener(
        "abort",
        () => {
          reject(init.signal?.reason);
        },
        { once: true },
      );
    });

  await expect(
    generateContent({
      apiKey: "server-gemini",
      prompt: "classify",
      schema: responseSchema,
      fetchImpl,
    }),
  ).rejects.toBeTruthy();

  expect(timeoutSpy).toHaveBeenCalledWith(GEMINI_REQUEST_ABORT_MS);
  timeoutSpy.mockRestore();
});
