import type { SupabaseClient } from "@supabase/supabase-js";

import { limits } from "../config/limits";
import { isConcurrencyMigrationMissing } from "./migration-missing";

function throwIfAborted(signal: AbortSignal): void {
  if (signal.aborted) {
    throw signal.reason ?? new DOMException("Aborted", "AbortError");
  }
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  throwIfAborted(signal);
  if (ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(signal.reason ?? new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

export async function waitForGlmSlot(input: {
  tryAcquire: () => Promise<boolean>;
  pollMs: number;
  signal: AbortSignal;
}): Promise<void> {
  while (true) {
    throwIfAborted(input.signal);
    if (await input.tryAcquire()) {
      return;
    }
    await sleep(input.pollMs, input.signal);
  }
}

async function tryAcquireGlmSlotRpc(
  admin: SupabaseClient,
  holderRunId: string,
): Promise<boolean> {
  const { data, error } = await admin.rpc("try_acquire_glm_slot", {
    p_holder_run_id: holderRunId,
    p_ttl_seconds: limits.glmSlotTtlSeconds,
  });
  if (error) {
    if (isConcurrencyMigrationMissing(error)) {
      return true;
    }
    throw error;
  }
  return data === true;
}

async function releaseGlmSlotRpc(
  admin: SupabaseClient,
  holderRunId: string,
): Promise<void> {
  const { error } = await admin.rpc("release_glm_slot", {
    p_holder_run_id: holderRunId,
  });
  if (error && !isConcurrencyMigrationMissing(error)) {
    throw error;
  }
}

export async function withGlmSlot<T>(
  admin: SupabaseClient | null,
  signal: AbortSignal,
  work: () => Promise<T>,
): Promise<T> {
  if (!admin) {
    return work();
  }

  const holderRunId = crypto.randomUUID();
  await waitForGlmSlot({
    tryAcquire: () => tryAcquireGlmSlotRpc(admin, holderRunId),
    pollMs: limits.glmSlotPollMs,
    signal,
  });

  try {
    return await work();
  } finally {
    await releaseGlmSlotRpc(admin, holderRunId);
  }
}
