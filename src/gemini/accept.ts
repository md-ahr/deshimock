import type { Row } from "../schema/ir";

export function acceptModelJson(text: string): { table: string; rows: Row[] } {
  const trimmed = text.trim();
  let parsed: unknown;

  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error("invalid model json");
  }

  if (JSON.stringify(parsed) !== trimmed) {
    throw new Error("invalid model json");
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("invalid model json");
  }

  const record = parsed as { table?: unknown; rows?: unknown };
  if (typeof record.table !== "string" || !Array.isArray(record.rows)) {
    throw new Error("invalid model json");
  }

  return { table: record.table, rows: record.rows as Row[] };
}
