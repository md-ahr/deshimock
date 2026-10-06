import { routes } from "../config/routes";

const PUBLIC_PATHS = new Set<string>([
  routes.login,
  routes.signup,
  routes.forgotPassword,
]);

const PROTECTED_PREFIXES = [
  routes.workbench,
  routes.history,
  routes.profile,
  routes.settings,
  routes.resetPassword,
];

function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function gateDecision(input: {
  pathname: string;
  hasSession: boolean;
}): { type: "next" } | { type: "redirect"; pathname: "/login" | "/generate" } {
  if (input.pathname === "/api" || input.pathname.startsWith("/api/")) {
    return { type: "next" };
  }

  if (input.pathname === "/auth/confirm") {
    return { type: "next" };
  }

  if (PUBLIC_PATHS.has(input.pathname)) {
    if (input.hasSession) {
      return { type: "redirect", pathname: routes.workbench };
    }
    return { type: "next" };
  }

  if (!input.hasSession && isProtected(input.pathname)) {
    return { type: "redirect", pathname: routes.login };
  }

  return { type: "next" };
}
