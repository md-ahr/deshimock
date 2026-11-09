import { limits } from "./limits";

export function classifyAbortMsForRows(rows: number): number {
  const clamped = Math.max(1, Math.min(rows, limits.maxRows));
  return Math.min(
    limits.classifyAbortMaxMs,
    limits.classifyAbortBaseMs + clamped * limits.classifyAbortPerRowMs,
  );
}

const OUTPUT_TOKEN_BUDGET = 11_000;
const TOKENS_PER_ROW_BASE = 64;
const TOKENS_PER_MODEL_COLUMN = 40;

export function modelRowChunkSize(
  totalRows: number,
  modelColumnCount: number,
): number {
  if (totalRows <= 0) {
    return 0;
  }
  const fields = Math.max(1, modelColumnCount);
  const tokensPerRow = TOKENS_PER_ROW_BASE + fields * TOKENS_PER_MODEL_COLUMN;
  const fit = Math.floor(OUTPUT_TOKEN_BUDGET / tokensPerRow);
  const chunkCap = Math.max(1, Math.min(limits.maxRows, fit));
  return Math.min(totalRows, chunkCap);
}

export function modelRowChunks(
  totalRows: number,
  modelColumnCount = 8,
): number[] {
  if (totalRows <= 0) {
    return [];
  }

  const chunkSize = modelRowChunkSize(totalRows, modelColumnCount);
  const chunks: number[] = [];
  let remaining = totalRows;
  while (remaining > 0) {
    const size = Math.min(chunkSize, remaining);
    chunks.push(size);
    remaining -= size;
  }
  return chunks;
}
