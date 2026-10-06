const PUBLIC_PATHS = new Set(["/login", "/signup", "/forgot-password"]);

const PROTECTED_PREFIXES = [
  "/history",
  "/profile",
  "/settings",
  "/reset-password",
];

function isProtected(pathname: string): boolean {
  if (pathname === "/") {
    return true;
  }
  return PROTECTED_PREFIXES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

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

  if (!input.hasSession && isProtected(input.pathname)) {
    return { type: "redirect", pathname: "/login" };
  }

  return { type: "next" };
}
