import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { recoveryAction, safeAuthNextPath } from "@/src/auth/recovery";
import { routes } from "@/src/config/routes";
import { supabaseHttpUrl } from "@/src/config/supabase-url";

function redirectTo(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  if (pathname === "/forgot-password") {
    url.searchParams.set("error", "expired");
  }
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  const action = recoveryAction({
    tokenHash: request.nextUrl.searchParams.get("token_hash"),
    type: request.nextUrl.searchParams.get("type"),
    code: request.nextUrl.searchParams.get("code"),
  });
  if (action.type === "invalid") {
    return redirectTo(request, "/forgot-password");
  }

  const supabaseUrl = supabaseHttpUrl(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  );
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
  if (supabaseUrl === null || supabaseKey === "") {
    return redirectTo(request, "/forgot-password");
  }

  const pending: {
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }[] = [];
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        pending.splice(0, pending.length, ...cookiesToSet);
      },
    },
  });

  const { error } =
    action.type === "verify"
      ? await supabase.auth.verifyOtp({
          type: "recovery",
          token_hash: action.tokenHash,
        })
      : await supabase.auth.exchangeCodeForSession(action.code);

  if (error) {
    return redirectTo(request, "/forgot-password");
  }

  const next = safeAuthNextPath(
    request.nextUrl.searchParams.get("next"),
    routes.resetPassword,
  );
  const success = redirectTo(request, next);
  for (const cookie of pending) {
    success.cookies.set(cookie.name, cookie.value, cookie.options);
  }
  return success;
}
