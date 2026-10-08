import { limits } from "./limits";

function combineAbortSignals(
  timeoutMs: number,
  caller?: AbortSignal,
): AbortSignal {
  const timeout = AbortSignal.timeout(timeoutMs);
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
      break;
    }
    signal.addEventListener("abort", () => abortFrom(signal), { once: true });
  }
  return controller.signal;
}

/** Wall-clock cap for one `/api/generate` run (model calls + repair + export). */
export function generationRunSignal(caller?: AbortSignal): AbortSignal {
  return combineAbortSignals(limits.runBudgetMs, caller);
}
