type PostgrestError = { code?: string; message?: string };

export function isConcurrencyMigrationMissing(error: PostgrestError): boolean {
  if (error.code === "PGRST202" || error.code === "PGRST205") {
    return true;
  }
  const message = error.message ?? "";
  return (
    message.includes("try_acquire_generation_inflight") ||
    message.includes("generation_inflight")
  );
}
