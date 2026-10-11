import type { SupabaseClient } from "@supabase/supabase-js";

import { quotaTiers, type QuotaTier } from "../config/limits";

import { dhakaDay } from "./dhaka";

export type UserQuota = {
  tier: QuotaTier;
  runsToday: number;
  limit: number;
  maxRowsPerTable: number;
};

export async function getUserQuota(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserQuota> {
  const { data: user } = await supabase
    .from("users")
    .select("quota_tier")
    .eq("id", userId)
    .single();

  const tier = (user?.quota_tier ?? "free") as QuotaTier;
  const today = dhakaDay(new Date());
  const { count } = await supabase
    .from("generation_history")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", `${today}T00:00:00+06:00`);

  return {
    tier,
    runsToday: count ?? 0,
    limit: quotaTiers[tier].runsPerDay,
    maxRowsPerTable: quotaTiers[tier].maxRowsPerTable,
  };
}
