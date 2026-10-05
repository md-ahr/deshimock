---
name: deshimock-gemini
description: Calls Gemini 3 Flash from DeshiMock for an exact JSON result with no extra text or thoughts. Use when writing the Gemini client, prompt, or response schema.
---

# Gemini 3 Flash

No Gemini MCP. Before changing the SDK call, query Context7 library `/websites/ai_google_dev_gemini-api` for `generateContent` JSON schema and thinking level. Do not paste the doc page.

```ts
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.generateContent({
  model: "gemini-3-flash-preview",
  contents: irJson,
  config: {
    maxOutputTokens: 8192,
    temperature: 0,
    responseMimeType: "application/json",
    responseSchema,
    thinkingConfig: { thinkingLevel: "minimal", includeThoughts: false },
    abortSignal: AbortSignal.timeout(6_000),
  },
});
```

The instruction is one line: `Return only the JSON value.` If the SDK rejects `thinkingConfig` or `abortSignal`, use the fields its types export. Keep thinking `minimal`, thoughts excluded, and the deadline 6 seconds.

Run that call once per table with `Promise.all`. `contents` is that table's IR only. `maxOutputTokens` is 8192 on each call.

Read the non-thought text only. `JSON.parse` must succeed with no leftover characters. A thought part, markdown fence, or any other text fails the run. Retry a 429 or 503 once, waiting `Retry-After` when present. Do not send a repair prompt. Do not switch models.
