import { describe, expect, it } from "vitest";

import { withTimeout, measureDuration } from "./timing";

describe("withTimeout", () => {
  it("resolves when the promise finishes first", async () => {
    await expect(withTimeout(Promise.resolve(42), 50, "slow")).resolves.toBe(
      42,
    );
  });

  it("rejects when the deadline passes", async () => {
    await expect(
      withTimeout(
        new Promise<number>((resolve) => {
          setTimeout(() => resolve(1), 200);
        }),
        20,
        "timed out",
      ),
    ).rejects.toThrow("timed out");
  });
});

it("measureDuration returns elapsed milliseconds", async () => {
  const [, ms] = await measureDuration(async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    return "ok";
  });
  expect(ms).toBeGreaterThanOrEqual(0);
});
