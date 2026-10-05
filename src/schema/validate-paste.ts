import { copy } from "../config/copy";
import { limits } from "../config/limits";

function matchCount(source: string, pattern: RegExp): number {
  return source.match(pattern)?.length ?? 0;
}

export function validatePaste(
  source: string,
): { ok: true } | { ok: false; message: string } {
  if (Buffer.byteLength(source, "utf8") > limits.maxSchemaBytes) {
    return { ok: false, message: copy.pasteTooLarge };
  }

  const tables =
    matchCount(source, /create\s+table\s+/gi) +
    matchCount(source, /^\s*model\s+\w+/gim);

  if (tables > limits.maxTables) {
    return { ok: false, message: copy.tooManyTables };
  }

  return { ok: true };
}
