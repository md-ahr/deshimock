import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { copy } from "@/src/config/copy";
import { guestQuota } from "@/src/config/limits";
import {
  GUEST_COOKIE_NAME,
  guestRunsLeft,
  guestSigningSecret,
  readGuestTicket,
} from "@/src/quota/guest";
import { runsLeft } from "@/src/quota/dhaka";
import { getUserQuota } from "@/src/quota/user-quota";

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

async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  if (url === "" || key === "") {
    return null;
  }
  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll() {},
    },
  });
}

export async function GET() {
  const userId = await sessionUserId();
  if (userId) {
    const supabase = await supabaseServer();
    if (!supabase) {
      return Response.json({ message: copy.runFailure }, { status: 502 });
    }
    const quota = await getUserQuota(supabase, userId);
    return Response.json({
      tier: "signed_in",
      left: runsLeft(quota.runsToday, quota.limit),
      limit: quota.limit,
      reset: copy.quotaReset,
    });
  }

  const serviceRole = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (serviceRole === "") {
    return Response.json({ message: copy.configFailure }, { status: 502 });
  }

  const cookieStore = await cookies();
  const guestValue = cookieStore.get(GUEST_COOKIE_NAME)?.value;
  const ticket = readGuestTicket(guestValue, guestSigningSecret(serviceRole));
  const limit = guestQuota.maxRuns;
  return Response.json({
    tier: "guest",
    left: guestRunsLeft(ticket.used, limit),
    limit,
    reset: copy.guestQuotaReset,
  });
}
