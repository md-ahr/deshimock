import { downloadName } from "../export/format";

export function downloadPlan(tables: string[]): {
  sql: string;
  json: string;
  csv: { kind: "file"; name: string } | { kind: "zip"; name: string };
} {
  const [first] = tables;
  if (!first || tables.length > 1) {
    return {
      sql: "deshimock-tables.sql",
      json: "deshimock-tables.json",
      csv: { kind: "zip", name: "deshimock-tables.zip" },
    };
  }

  return {
    sql: downloadName(first, "sql"),
    json: downloadName(first, "json"),
    csv: { kind: "file", name: downloadName(first, "csv") },
  };
}

export function downloadControls(tables: string[]): {
  format: "sql" | "json" | "csv";
  name: string;
  label: "SQL" | "JSON" | "CSV" | "ZIP";
}[] {
  const plan = downloadPlan(tables);
  return [
    { format: "sql", name: plan.sql, label: "SQL" },
    { format: "json", name: plan.json, label: "JSON" },
    {
      format: "csv",
      name: plan.csv.name,
      label: plan.csv.kind === "zip" ? "ZIP" : "CSV",
    },
  ];
}
