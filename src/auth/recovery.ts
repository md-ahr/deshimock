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

export function recoveryRedirect(origin: string): string {
  const base = origin.endsWith("/") ? origin.slice(0, -1) : origin;
  return `${base}/auth/confirm?next=/reset-password`;
}
