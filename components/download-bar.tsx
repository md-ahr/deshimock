"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { notifyAction } from "@/components/notify-action";
import { Button } from "@/components/ui/button";
import { copy } from "@/src/config/copy";
import { downloadName } from "@/src/export/format";
import { zipCsvs } from "@/src/export/zip";
import { downloadPlan } from "@/src/ui/downloads";
import { defaultSchemaName } from "@/src/ui/saved-schemas";
import { updateSession } from "@/src/ui/session";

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

export function RunAgain(props: {
  source: string;
  rowsPerTable: number;
  tables: string[];
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    if (pending) {
      return;
    }
    setPending(true);
    try {
      const generated = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          source: props.source,
          rowsPerTable: props.rowsPerTable,
          force: true,
        }),
      });
      const body = (await generated.json()) as {
        message?: string;
        sql?: string;
        json?: string;
        csv?: Record<string, string>;
        runsLeft?: number;
      };
      if (!generated.ok || !body.sql || !body.json || !body.csv) {
        notifyAction("error", body.message ?? copy.runFailure);
        return;
      }

      const saved = await fetch("/api/history", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          schemaName: defaultSchemaName(props.tables),
          source: props.source,
          rowsPerTable: props.rowsPerTable,
          sql: body.sql,
          json: body.json,
          csv: body.csv,
        }),
      });
      const savedBody = (await saved.json()) as {
        id?: string;
        message?: string;
      };
      if (!saved.ok || typeof savedBody.id !== "string") {
        notifyAction("error", savedBody.message ?? copy.runFailure);
        return;
      }
      if (typeof body.runsLeft === "number" && body.runsLeft > 0) {
        updateSession({ runsLeft: body.runsLeft - 1 });
      }
      notifyAction("success", copy.savedRunSuccess);
      router.push(`/history/${savedBody.id}`);
      router.refresh();
    } catch {
      notifyAction("error", copy.runFailure);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        aria-busy={pending}
        onClick={() => {
          void onClick();
        }}
      >
        {copy.runAgain}
      </Button>
    </div>
  );
}
