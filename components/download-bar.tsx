"use client";

import {
  FileArchiveIcon,
  FileCodeIcon,
  FileJsonIcon,
  FileSpreadsheetIcon,
} from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { notifyAction } from "@/components/notify-action";
import { Button } from "@/components/ui/button";
import { EVENTS } from "@/src/analytics/events";
import { trackEvent } from "@/src/analytics/posthog";
import { copy } from "@/src/config/copy";
import { generateFailureMessage } from "@/src/ui/generate-response";
import { downloadName } from "@/src/export/format";
import { zipCsvs } from "@/src/export/zip";
import { downloadControls } from "@/src/ui/downloads";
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

function DownloadIcon(props: { format: "sql" | "json" | "csv"; zip: boolean }) {
  if (props.format === "sql") {
    return <FileCodeIcon data-icon="inline-start" />;
  }
  if (props.format === "json") {
    return <FileJsonIcon data-icon="inline-start" />;
  }
  if (props.zip) {
    return <FileArchiveIcon data-icon="inline-start" />;
  }
  return <FileSpreadsheetIcon data-icon="inline-start" />;
}

export function DownloadBar(props: {
  tables: string[];
  sql: string;
  json: string;
  csv: Record<string, string>;
}) {
  const controls = downloadControls(props.tables);

  function download(format: "sql" | "json" | "csv", name: string) {
    if (format === "sql") {
      saveFile(name, props.sql, "application/sql");
      return;
    }
    if (format === "json") {
      saveFile(name, props.json, "application/json");
      return;
    }
    if (props.tables.length <= 1) {
      const table = props.tables[0] ?? "";
      saveFile(name, props.csv[table] ?? "", "text/csv;charset=utf-8");
      return;
    }

    const files: Record<string, string> = {};
    for (const table of props.tables) {
      files[downloadName(table, "csv")] = props.csv[table] ?? "";
    }
    saveFile(name, bytesToArrayBuffer(zipCsvs(files)), "application/zip");
  }

  return (
    <div className="flex flex-wrap justify-end gap-2">
      {controls.map((control) => (
        <Button
          key={control.format}
          type="button"
          variant="outline"
          size="sm"
          title={control.name}
          aria-label={control.name}
          onClick={() => {
            trackEvent(EVENTS.DOWNLOAD_CLICKED, { format: control.format });
            download(control.format, control.name);
          }}
        >
          <DownloadIcon format={control.format} zip={control.label === "ZIP"} />
          {control.label}
        </Button>
      ))}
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
        notifyAction(
          "error",
          generateFailureMessage(generated.status, body.message),
        );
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
