export type AuthFieldKind = "name" | "email" | "password" | "confirm";

export function authFieldIcon(
  kind: AuthFieldKind,
): "user" | "mail" | "lock" | "lock-keyhole" {
  if (kind === "name") return "user";
  if (kind === "email") return "mail";
  if (kind === "confirm") return "lock-keyhole";
  return "lock";
}
