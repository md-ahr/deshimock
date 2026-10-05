import { expect, it } from "vitest";
import { limits } from "../config/limits";
import { generateTable } from "./client";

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
