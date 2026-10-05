import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { gateDecision } from "@/src/auth/gate";
import { securityHeaders } from "@/src/config/headers";

function supabaseOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
  if (!configured.startsWith("http")) {
    return "https://*.supabase.co";
  }
  try {
    return new URL(configured).origin;
  } catch {
    return "https://*.supabase.co";
  }
}

function contentSecurityPolicy(): { nonce: string; policy: string } {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const policy =
    securityHeaders(supabaseOrigin(), {
      nonce,
      dev: process.env.NODE_ENV === "development",
    }).find((header) => header.key === "Content-Security-Policy")?.value ?? "";
  return { nonce, policy };
}

function nextWithPolicy(requestHeaders: Headers, policy: string): NextResponse {
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set("Content-Security-Policy", policy);
  return response;
}

export async function proxy(request: NextRequest) {
  const { nonce, policy } = contentSecurityPolicy();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);
  let response = nextWithPolicy(requestHeaders, policy);
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  let hasSession = false;

  if (supabaseUrl !== "" && supabaseKey !== "") {
    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = nextWithPolicy(requestHeaders, policy);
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
    redirect.headers.set("Content-Security-Policy", policy);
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
