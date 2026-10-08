import type { SupabaseClient } from "@supabase/supabase-js";

import { limits } from "../config/limits";
import { createInflight, type RunLease } from "./inflight";
import { isConcurrencyMigrationMissing } from "./migration-missing";

export type RunGate = {
  tryStart(userId: string): Promise<RunLease | null>;
  finish(userId: string, lease: RunLease): Promise<void>;
};

export function createRunGate(admin: SupabaseClient | null): RunGate {
  const memory = createInflight();

  return {
    async tryStart(userId) {
      if (!admin) {
        return memory.tryStart(userId);
      }

      const runId = crypto.randomUUID();
      const { data, error } = await admin.rpc(
        "try_acquire_generation_inflight",
        {
          p_user_id: userId,
          p_run_id: runId,
          p_ttl_seconds: limits.generationInflightTtlSeconds,
        },
      );

      if (error) {
        if (isConcurrencyMigrationMissing(error)) {
          return memory.tryStart(userId);
        }
        throw error;
      }

      if (data !== true) {
        return null;
      }

      return { runId, backend: "db" };
    },

    async finish(userId, lease) {
      if (lease.backend === "db" && admin) {
        const { error } = await admin.rpc("release_generation_inflight", {
          p_user_id: userId,
          p_run_id: lease.runId,
        });
        if (error && !isConcurrencyMigrationMissing(error)) {
          throw error;
        }
        return;
      }
      memory.finish(userId, lease);
    },
  };
}
