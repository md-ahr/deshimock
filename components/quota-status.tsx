"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { copy } from "@/src/config/copy";
import { guestQuota, quotaTiers } from "@/src/config/limits";
import { dhakaDay, runsLeft } from "@/src/quota/dhaka";
import { getSession, subscribeSession } from "@/src/ui/session";

export function QuotaStatus() {
  const sessionRunsLeft = useSyncExternalStore(
    subscribeSession,
    () => getSession().runsLeft,
    () => getSession().runsLeft,
  );
  const [fetchedLeft, setFetchedLeft] = useState<number | null>(null);
  const [limit, setLimit] = useState<number>(quotaTiers.free.runsPerDay);
  const [tier, setTier] = useState<"guest" | "signed_in">("guest");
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
          const response = await fetch("/api/quota");
          const body = (await response.json()) as {
            tier?: string;
            left?: number;
            limit?: number;
          };
          if (active && response.ok) {
            setTier(body.tier === "signed_in" ? "signed_in" : "guest");
            setLimit(
              typeof body.limit === "number" ? body.limit : guestQuota.maxRuns,
            );
            setFetchedLeft(
              typeof body.left === "number" ? body.left : guestQuota.maxRuns,
            );
          }
          return;
        }

        const { data: profile } = await supabase
          .from("users")
          .select("quota_tier")
          .eq("id", userData.user.id)
          .single();
        const tier =
          profile?.quota_tier === "paid" ? quotaTiers.paid : quotaTiers.free;

        const { data } = await supabase
          .from("generation_history")
          .select("created_at")
          .eq("user_id", userData.user.id);
        const today = dhakaDay(new Date());
        const used = ((data ?? []) as { created_at: string }[]).filter(
          (row) => dhakaDay(new Date(row.created_at)) === today,
        ).length;
        if (active) {
          setTier("signed_in");
          setLimit(tier.runsPerDay);
          setFetchedLeft(runsLeft(used, tier.runsPerDay));
        }
      } catch {
        if (active) {
          setTier("guest");
          setFetchedLeft(guestQuota.maxRuns);
          setLimit(guestQuota.maxRuns);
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
      <p className="text-sm font-medium tabular-nums">
        {tier === "guest"
          ? copy.guestQuota(left, limit)
          : copy.quota(left, limit)}
      </p>
      <p className="text-muted-foreground text-xs">
        {tier === "guest" ? copy.guestQuotaReset : copy.quotaReset}
      </p>
    </div>
  );
}
