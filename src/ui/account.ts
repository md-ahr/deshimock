import { createSupabaseAdmin } from "../auth/admin-client";
import { profileNameError } from "./settings";
import { profileRowFromAuth } from "./profile-row";

async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  if (url === "" || key === "") {
    return null;
  }

  const { cookies } = await import("next/headers");
  const { createServerClient } = await import("@supabase/ssr");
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

async function signedInUser() {
  const supabase = await supabaseServer();
  if (!supabase) {
    return null;
  }
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function updateAccountName(
  name: string,
): Promise<
  { ok: true; userId: string } | { ok: false; status: 400 | 401 | 502 }
> {
  const invalid = profileNameError(name);
  if (invalid) {
    return { ok: false, status: 400 };
  }

  const user = await signedInUser();
  if (!user) {
    return { ok: false, status: 401 };
  }

  const admin = createSupabaseAdmin();
  if (!admin) {
    return { ok: false, status: 502 };
  }

  const trimmed = name.trim();
  const { data: existing, error: lookupError } = await admin
    .from("users")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();
  if (lookupError) {
    return { ok: false, status: 502 };
  }

  if (existing) {
    const { error } = await admin
      .from("users")
      .update({ name: trimmed })
      .eq("id", user.id);
    if (error) {
      return { ok: false, status: 502 };
    }
  } else {
    const row = profileRowFromAuth({
      id: user.id,
      email: user.email,
      name: trimmed,
    });
    const { error } = await admin.from("users").insert(row);
    if (error) {
      return { ok: false, status: 502 };
    }
  }

  const metadata =
    user.user_metadata && typeof user.user_metadata === "object"
      ? { ...user.user_metadata, name: trimmed }
      : { name: trimmed };
  await admin.auth.admin.updateUserById(user.id, { user_metadata: metadata });
  return { ok: true, userId: user.id };
}

export async function deleteSignedInAccount(): Promise<
  { ok: true; userId: string } | { ok: false; status: 401 | 502 }
> {
  const user = await signedInUser();
  if (!user) {
    return { ok: false, status: 401 };
  }

  const admin = createSupabaseAdmin();
  if (!admin) {
    return { ok: false, status: 502 };
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return { ok: false, status: 502 };
  }
  return { ok: true, userId: user.id };
}
