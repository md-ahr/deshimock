export function isAdminUser(userId: string): boolean {
  const raw = (process.env.DESHIMOCK_ADMIN_USER_IDS ?? "").trim();
  if (raw.length === 0) {
    return false;
  }
  const allowed = new Set(
    raw
      .split(",")
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0),
  );
  return allowed.has(userId);
}
