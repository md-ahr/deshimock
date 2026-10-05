"use client";

import { Button } from "@/components/ui/button";
import { downloadName } from "@/src/export/format";
import { zipCsvs } from "@/src/export/zip";
import { downloadPlan } from "@/src/ui/downloads";

function bytesToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

function saveFile(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function DownloadBar(props: {
  tables: string[];
  sql: string;
  json: string;
  csv: Record<string, string>;
}) {
  const plan = downloadPlan(props.tables);

  function downloadCsv() {
    if (plan.csv.kind === "file") {
      const table = props.tables[0] ?? "";
      saveFile(plan.csv.name, props.csv[table] ?? "", "text/csv;charset=utf-8");
      return;
    }

    const files: Record<string, string> = {};
    for (const table of props.tables) {
      files[downloadName(table, "csv")] = props.csv[table] ?? "";
    }
    saveFile(
      plan.csv.name,
      bytesToArrayBuffer(zipCsvs(files)),
      "application/zip",
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          saveFile(plan.sql, props.sql, "application/sql");
        }}
      >
        {plan.sql}
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          saveFile(plan.json, props.json, "application/json");
        }}
      >
        {plan.json}
      </Button>
      <Button type="button" variant="outline" onClick={downloadCsv}>
        {plan.csv.name}
      </Button>
    </div>
  );
}
