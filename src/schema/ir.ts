export type ColumnIr = {
  name: string;
  dataType: "int" | "text" | "numeric" | "bool" | "uuid" | "timestamp";
  nullable: boolean;
  primaryKey: boolean;
  references: { table: string; column: string } | null;
};

export type TableIr = {
  name: string;
  columns: ColumnIr[];
};

export type SchemaIr = { tables: TableIr[] };

export type Cell = string | number | boolean | null;
export type Row = Record<string, Cell>;
export type RowSet = Record<string, Row[]>;
