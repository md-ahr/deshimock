import { copy } from "../config/copy";
import { validationLimits } from "../config/limits";
import { parseSchema } from "./parse";

function matchCount(source: string, pattern: RegExp): number {
  return source.match(pattern)?.length ?? 0;
}

function looksSupported(source: string): boolean {
  return /create\s+table/i.test(source) || /^\s*model\s+\w+/m.test(source);
}

function hasReadableTable(source: string): boolean {
  return parseSchema(source).tables.some((table) =>
    table.columns.some((column) => column.name.trim().length > 0),
  );
}

function containsDangerousPatterns(source: string): boolean {
  const patterns = [
    /;\s*drop\s+/i,
    /;\s*delete\s+/i,
    /;\s*truncate\s+/i,
    /;\s*update\s+/i,
    /;\s*insert\s+/i,
    /;\s*exec\s*\(/i,
  ];
  return patterns.some((pattern) => pattern.test(source));
}

export function validatePaste(
  source: string,
): { ok: true } | { ok: false; message: string } {
  if (Buffer.byteLength(source, "utf8") > validationLimits.maxSchemaBytes) {
    return { ok: false, message: copy.pasteTooLarge };
  }

  const tables =
    matchCount(source, /create\s+table\s+/gi) +
    matchCount(source, /^\s*model\s+\w+/gim);

  if (tables > validationLimits.maxTables) {
    return { ok: false, message: copy.tooManyTables };
  }

  if (containsDangerousPatterns(source)) {
    return { ok: false, message: copy.disallowedSchemaPattern };
  }

  if (source.trim().length === 0) {
    return { ok: true };
  }

  if (!looksSupported(source)) {
    return { ok: false, message: copy.unrecognizedSchema };
  }

  if (!hasReadableTable(source)) {
    return { ok: false, message: copy.unreadableSchema };
  }

  return { ok: true };
}
