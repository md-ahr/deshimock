import type { SchemaIr } from "./ir";
import { inferForeignKeys } from "./infer-foreign-keys";
import { parsePrisma } from "./parse-prisma";
import { parseSql } from "./parse-sql";

export function parseSchema(source: string): SchemaIr {
  const ir = /^\s*model\s+/m.test(source)
    ? parsePrisma(source)
    : parseSql(source);
  return inferForeignKeys(ir);
}
