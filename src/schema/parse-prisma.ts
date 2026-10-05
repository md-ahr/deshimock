import type { ColumnIr, SchemaIr } from "./ir";

function dataType(raw: string): ColumnIr["dataType"] {
  return raw === "Int" ? "int" : "text";
}

export function parsePrisma(source: string): SchemaIr {
  const tables: SchemaIr["tables"] = [];

  for (const match of source.matchAll(/model\s+(\w+)\s*\{([^}]*)\}/g)) {
    const name = match[1] ?? "";
    const body = match[2] ?? "";
    const columns: ColumnIr[] = [];

    for (const line of body.split("\n")) {
      if (line.includes("@relation(fields:")) {
        const relation = line.match(
          /@relation\(\s*fields:\s*\[(\w+)\]\s*,\s*references:\s*\[(\w+)\]\s*\)/,
        );
        const table = line.match(/^\s*\w+\s+(\w+)/)?.[1];
        const fieldName = relation?.[1];
        const column = relation?.[2];
        const target = columns.find((item) => item.name === fieldName);
        if (target && table && column) {
          target.references = { table, column };
        }
        continue;
      }

      const field = line.match(/^\s*(\w+)\s+(\w+)(\?)?/);
      const fieldName = field?.[1];
      const rawType = field?.[2];
      if (!field || !fieldName || !rawType) {
        continue;
      }

      const primaryKey = line.includes("@id");
      columns.push({
        name: fieldName,
        dataType: dataType(rawType),
        nullable: primaryKey ? false : field[3] === "?",
        primaryKey,
        references: null,
      });
    }

    tables.push({ name, columns });
  }

  return { tables };
}
