import type { SchemaIr } from "./ir";
import { parsePrisma } from "./parse-prisma";
import { parseSql } from "./parse-sql";

export function parseSchema(source: string): SchemaIr {
  if (/^\s*model\s+/m.test(source)) {
    return parsePrisma(source);
  }
  return parseSql(source);
}
