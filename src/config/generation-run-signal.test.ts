import { expect, it } from "vitest";

import { limits } from "./limits";
import { generationRunSignal } from "./generation-run-signal";

it("uses the configured run budget for generation", () => {
  expect(limits.runBudgetMs).toBe(180_000);
  const signal = generationRunSignal();
  expect(signal.aborted).toBe(false);
  signal.throwIfAborted?.();
});
