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

it("sends chat completions with json_object format", async () => {
  let url = "";
  let body = "";
  const fetchImpl: typeof fetch = async (requestUrl, init) => {
    url = String(requestUrl);
    body = String(init?.body);
    return Response.json({
      choices: [
        {
          message: {
            content: '{"table":"customers","rows":[]}',
            reasoning_content: "ignore me",
          },
        },
      ],
    });
  };

  await generateTable({
    apiKey: "server-glm",
    baseUrl: limits.glmBaseUrl,
    model: limits.glmModel,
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
      ],
      rows: 2,
      parentKeys: {},
    }),
    fetchImpl,
  });

  expect(url).toBe(`${limits.glmBaseUrl}/chat/completions`);
  const parsed = JSON.parse(body);
  expect(parsed.model).toBe(limits.glmModel);
  expect(parsed.response_format).toEqual({ type: "json_object" });
  expect(parsed.max_tokens).toBe(limits.glmMaxOutputTokens);
  expect(parsed.temperature).toBe(0);
  expect(parsed.messages[0].role).toBe("system");
  expect(parsed.messages[1].role).toBe("user");
  expect(String(parsed.messages[1].content)).toContain('"name":"customers"');
});

it("fails a quota retry instead of sleeping past the call budget", async () => {
  vi.useFakeTimers();
  try {
    let calls = 0;
    const pending = generateTable({
      apiKey: "server-glm",
      baseUrl: limits.glmBaseUrl,
      model: limits.glmModel,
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
      choices: [
        {
          message: { content: '{"table":"employees","rows":[]}' },
        },
      ],
    });
  };
  const text = await generateTable({
    apiKey: "server-glm",
    baseUrl: limits.glmBaseUrl,
    model: limits.glmModel,
    irJson: '{"table":"employees"}',
    fetchImpl,
  });
  expect(text).toBe('{"table":"employees","rows":[]}');
  expect(attempts).toHaveLength(2);
  const body = JSON.parse(String(attempts[0]!.body));
  expect(body.max_tokens).toBe(limits.glmMaxOutputTokens);
  expect(body.temperature).toBe(0);
  expect(JSON.stringify(body)).not.toContain("CREATE TABLE");
});
