const PUBLIC_PATHS = new Set(["/login", "/signup", "/forgot-password"]);

export function gateDecision(input: {
  pathname: string;
  hasSession: boolean;
}): { type: "next" } | { type: "redirect"; pathname: "/login" | "/" } {
  if (input.pathname === "/api" || input.pathname.startsWith("/api/")) {
    return { type: "next" };
  }

  if (input.pathname === "/auth/confirm") {
    return { type: "next" };
  }

  if (PUBLIC_PATHS.has(input.pathname)) {
    if (input.hasSession) {
      return { type: "redirect", pathname: "/" };
    }
    return { type: "next" };
  }

  if (!input.hasSession) {
    return { type: "redirect", pathname: "/login" };
  }

  return { type: "next" };
}
