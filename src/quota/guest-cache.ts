import type { RowSet } from "../schema/ir";
import { schemaFingerprint } from "../ui/schema-match";

export type GuestCachedRun = {
  rows: RowSet;
  sql: string;
  json: string;
  csv: Record<string, string>;
};

const cache = new Map<string, GuestCachedRun>();

export function guestRunCacheKey(
  guestId: string,
  source: string,
  rowsPerTable: number,
): string {
  return `${guestId}:${schemaFingerprint(source)}:${rowsPerTable}`;
}

export function getGuestCachedRun(
  guestId: string,
  source: string,
  rowsPerTable: number,
): GuestCachedRun | null {
  try {
    return cache.get(guestRunCacheKey(guestId, source, rowsPerTable)) ?? null;
  } catch {
    return null;
  }
}

export function setGuestCachedRun(
  guestId: string,
  source: string,
  rowsPerTable: number,
  run: GuestCachedRun,
): void {
  try {
    cache.set(guestRunCacheKey(guestId, source, rowsPerTable), run);
  } catch {
    // Unreadable schema: skip cache rather than failing generation.
  }
}

export function clearGuestRunCache(): void {
  cache.clear();
}
