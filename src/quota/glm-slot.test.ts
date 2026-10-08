import { expect, it, vi } from "vitest";

import { waitForGlmSlot } from "./glm-slot";

it("polls until a GLM slot is acquired", async () => {
  vi.useFakeTimers();
  try {
    let attempts = 0;
    const pending = waitForGlmSlot({
      tryAcquire: async () => {
        attempts += 1;
        return attempts >= 3;
      },
      pollMs: 100,
      signal: AbortSignal.timeout(5_000),
    });

    await vi.advanceTimersByTimeAsync(250);
    await expect(pending).resolves.toBeUndefined();
    expect(attempts).toBe(3);
  } finally {
    vi.useRealTimers();
  }
});

it("stops polling when the run signal aborts", async () => {
  const controller = new AbortController();
  let attempts = 0;
  const pending = waitForGlmSlot({
    tryAcquire: async () => {
      attempts += 1;
      return false;
    },
    pollMs: 10,
    signal: controller.signal,
  });
  controller.abort();
  await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  expect(attempts).toBeGreaterThanOrEqual(1);
});
