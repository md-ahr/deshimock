import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { gateDecision } from "@/src/auth/gate";
import { supabaseHttpUrl } from "@/src/config/supabase-url";

function nextWithRequest(requestHeaders: Headers): NextResponse {
  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  let response = nextWithRequest(requestHeaders);
  const supabaseUrl = supabaseHttpUrl(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  );
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "";
  let hasSession = false;

  if (supabaseUrl !== null && supabaseKey !== "") {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = nextWithRequest(requestHeaders);
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value);
          }
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    hasSession = data.user !== null;
  }
  const decision = gateDecision({
    pathname: request.nextUrl.pathname,
    hasSession,
  });

  if (decision.type === "redirect") {
    const url = request.nextUrl.clone();
    url.pathname = decision.pathname;
    const redirect = NextResponse.redirect(url);
    for (const cookie of response.cookies.getAll()) {
      redirect.cookies.set(cookie);
    }
    return redirect;
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|.*\\..*).*)"],
};
