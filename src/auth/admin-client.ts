import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { readServerEnv } from "@/src/config/env";

export function createSupabaseAdmin(): SupabaseClient | null {
  try {
    const env = readServerEnv(process.env);
    return createClient(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.SUPABASE_SERVICE_ROLE_KEY,
      {
        auth: { persistSession: false, autoRefreshToken: false },
      },
    );
  } catch {
    return null;
  }
}
