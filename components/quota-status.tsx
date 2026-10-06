"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import { pacificDay, runsLeft } from "@/src/quota/pacific";
import { getSession, subscribeSession } from "@/src/ui/session";

export function QuotaStatus() {
  const sessionRunsLeft = useSyncExternalStore(
    subscribeSession,
    () => getSession().runsLeft,
    () => getSession().runsLeft,
  );
  const [fetchedLeft, setFetchedLeft] = useState<number | null>(null);
  const left = sessionRunsLeft ?? fetchedLeft;

  useEffect(() => {
    if (sessionRunsLeft !== null) {
      return;
    }

    let active = true;

    void (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) {
          if (active) {
            setFetchedLeft(limits.runsPerPacificDay);
          }
          return;
        }

        const { data } = await supabase
          .from("generation_history")
          .select("created_at")
          .eq("user_id", userData.user.id);
        const today = pacificDay(new Date());
        const used = ((data ?? []) as { created_at: string }[]).filter(
          (row) => pacificDay(new Date(row.created_at)) === today,
        ).length;
        if (active) {
          setFetchedLeft(runsLeft(used));
        }
      } catch {
        if (active) {
          setFetchedLeft(limits.runsPerPacificDay);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [sessionRunsLeft]);

  if (left === null) {
    return (
      <div
        className="border-border bg-card w-full min-w-0 rounded-lg border px-3 py-2 sm:w-auto"
        aria-busy="true"
        aria-live="polite"
      >
        <Skeleton
          aria-hidden
          className="mb-1 h-5 w-40 motion-reduce:animate-none"
        />
        <Skeleton aria-hidden className="h-3 w-52 motion-reduce:animate-none" />
      </div>
    );
  }

  return (
    <div
      className="border-border bg-card w-full min-w-0 rounded-lg border px-3 py-2 sm:w-auto"
      aria-live="polite"
    >
      <p className="text-sm font-medium tabular-nums">{copy.quota(left)}</p>
      <p className="text-muted-foreground text-xs">{copy.quotaReset}</p>
    </div>
  );
}
