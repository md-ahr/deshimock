import { copy } from "../config/copy";
import { limits } from "../config/limits";

export function validateRows(
  value: number,
): { ok: true; rows: number } | { ok: false; message: string } {
  if (Number.isInteger(value) && value >= 1 && value <= limits.maxRows) {
    return { ok: true, rows: value };
  }

  return { ok: false, message: copy.badRowCount };
}
