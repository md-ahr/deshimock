import { limits } from "./limits";

export function glmAbortMsForRows(rows: number): number {
  const clamped = Math.max(1, Math.min(rows, limits.maxRows));
  return Math.min(
    limits.glmAbortMaxMs,
    limits.glmAbortBaseMs + clamped * limits.glmAbortPerRowMs,
  );
}

export function glmRowChunks(totalRows: number): number[] {
  if (totalRows <= 0) {
    return [];
  }

  const chunks: number[] = [];
  let remaining = totalRows;
  while (remaining > 0) {
    const size = Math.min(limits.defaultRows, remaining);
    chunks.push(size);
    remaining -= size;
  }
  return chunks;
}
