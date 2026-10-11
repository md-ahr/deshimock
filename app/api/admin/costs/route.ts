import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { isAdminUser } from "@/src/auth/admin";
import { createSupabaseAdmin } from "@/src/auth/admin-client";
import { createLogger } from "@/src/logging/logger";
import { generateRequestId } from "@/src/logging/request-id";

async function sessionUserId(): Promise<string | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  if (url === "" || key === "") {
    return null;
  }
  const cookieStore = await cookies();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll() {},
    },
  });
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function GET(request: Request) {
  const requestId = generateRequestId();
  const logger = createLogger({
    requestId,
    route: "/api/admin/costs",
  });
  const started = performance.now();

  const userId = await sessionUserId();
  if (!userId) {
    logger.warn("admin costs unauthorized");
    return Response.json({ message: "Sign in" }, { status: 401 });
  }
  if (!isAdminUser(userId)) {
    logger.warn("admin costs forbidden", { userId });
    return Response.json({ message: "Forbidden" }, { status: 403 });
  }

  const admin = createSupabaseAdmin();
  if (!admin) {
    logger.error("admin client missing");
    return Response.json({ message: "Unavailable" }, { status: 502 });
  }

  const url = new URL(request.url);
  const days = Number(url.searchParams.get("days") ?? "7");
  const windowDays = Number.isFinite(days) && days > 0 ? Math.min(days, 90) : 7;
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - windowDays);

  const { data, error } = await admin
    .from("generation_history")
    .select("user_id, created_at, cost_usd, prompt_tokens, completion_tokens")
    .gte("created_at", since.toISOString());

  if (error) {
    logger.error("admin costs query failed");
    return Response.json({ message: "Unavailable" }, { status: 502 });
  }

  const byDay = new Map<string, { costUsd: number; runs: number }>();
  const byUser = new Map<string, { costUsd: number; runs: number }>();

  for (const row of data ?? []) {
    const cost = Number(row.cost_usd ?? 0);
    const day = (row.created_at as string).slice(0, 10);
    const dayEntry = byDay.get(day) ?? { costUsd: 0, runs: 0 };
    dayEntry.costUsd += cost;
    dayEntry.runs += 1;
    byDay.set(day, dayEntry);

    const uid = row.user_id as string;
    const userEntry = byUser.get(uid) ?? { costUsd: 0, runs: 0 };
    userEntry.costUsd += cost;
    userEntry.runs += 1;
    byUser.set(uid, userEntry);
  }

  logger.info("admin costs ok", {
    durationMs: Math.round(performance.now() - started),
    windowDays,
  });

  return Response.json({
    windowDays,
    byDay: Object.fromEntries(byDay),
    byUser: Object.fromEntries(byUser),
  });
}
