export type RecoveryAction =
  | { type: "verify"; tokenHash: string }
  | { type: "exchange"; code: string }
  | { type: "invalid" };

export function recoveryAction(input: {
  tokenHash: string | null;
  type: string | null;
  code: string | null;
}): RecoveryAction {
  const tokenHash = input.tokenHash?.trim() ?? "";
  if (tokenHash !== "" && input.type === "recovery") {
    return { type: "verify", tokenHash };
  }

  const code = input.code?.trim() ?? "";
  if (code !== "") {
    return { type: "exchange", code };
  }

  return { type: "invalid" };
}

export function normalizeAppOrigin(origin: string): string {
  const trimmed = origin.trim();
  return trimmed.endsWith("/") ? trimmed.slice(0, -1) : trimmed;
}

export function appOriginFromEnv(source: {
  NEXT_PUBLIC_APP_URL?: string;
}): string | null {
  const configured = source.NEXT_PUBLIC_APP_URL?.trim() ?? "";
  return configured === "" ? null : normalizeAppOrigin(configured);
}

export function resolveAppOrigin(
  browserOrigin: string,
  envUrl?: string,
): string {
  const fromEnv = envUrl?.trim() ?? "";
  if (fromEnv !== "") {
    return normalizeAppOrigin(fromEnv);
  }
  return normalizeAppOrigin(browserOrigin);
}

export function authConfirmRedirect(origin: string, nextPath: string): string {
  const next = nextPath.startsWith("/") ? nextPath : `/${nextPath}`;
  return `${normalizeAppOrigin(origin)}/auth/confirm?next=${encodeURIComponent(next)}`;
}

export function recoveryRedirect(origin: string): string {
  return authConfirmRedirect(origin, "/reset-password");
}

export function signUpEmailRedirect(origin: string): string {
  return authConfirmRedirect(origin, "/generate");
}

export function safeAuthNextPath(
  next: string | null,
  fallback: string,
): string {
  const value = next?.trim() ?? "";
  if (value === "" || !value.startsWith("/") || value.startsWith("//")) {
    return fallback;
  }
  return value;
}

/** Supabase may send users to Site URL root with ?code= when redirect URL was not set. */
export function supabaseAuthLandingRedirect(
  pathname: string,
  search: string,
): string | null {
  if (pathname !== "/") {
    return null;
  }
  const params = new URLSearchParams(
    search.startsWith("?") ? search.slice(1) : search,
  );
  const hasCode = (params.get("code")?.trim() ?? "") !== "";
  const tokenHash = params.get("token_hash")?.trim() ?? "";
  const type = params.get("type")?.trim() ?? "";
  if (!hasCode && tokenHash === "") {
    return null;
  }
  if (!params.has("next")) {
    if (type === "recovery" || tokenHash !== "") {
      params.set("next", "/reset-password");
    } else {
      params.set("next", "/generate");
    }
  }
  return `/auth/confirm?${params.toString()}`;
}
