import { copy } from "../config/copy";
import { limits, validationLimits } from "../config/limits";

export function validateRows(
  value: number,
  maxRows: number = validationLimits.maxRowsPerRequest,
): { ok: true; rows: number } | { ok: false; message: string } {
  const cap = Math.min(maxRows, limits.maxRows);
  if (Number.isInteger(value) && value >= 1 && value <= cap) {
    return { ok: true, rows: value };
  }

  return { ok: false, message: copy.badRowCount };
}
