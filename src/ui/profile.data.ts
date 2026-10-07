import { createServerClient } from "@supabase/ssr";

import { createSupabaseAdmin } from "../auth/admin-client";
import type { ProfileRow } from "./profile";

async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  if (url === "" || key === "") {
    return null;
  }

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components can read cookies when the response is already streaming.
        }
      },
    },
  });
}

export async function readSignedInAuthUser() {
  const supabase = await supabaseServer();
  if (!supabase) {
    return null;
  }
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    return null;
  }
  return data.user;
}

export async function readProfileRowByUserId(
  userId: string,
): Promise<ProfileRow | null> {
  const admin = createSupabaseAdmin();
  if (!admin) {
    return null;
  }
  const { data, error } = await admin
    .from("users")
    .select("name, email, created_at")
    .eq("id", userId)
    .maybeSingle();
  if (error) {
    return null;
  }
  return data as ProfileRow | null;
}
