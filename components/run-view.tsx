import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { AppHeader } from "@/components/app-header";
import { HistoryDeleteButton } from "@/components/history-delete-button";
import { PageToast } from "@/components/page-toast";
import { QuotaStatus } from "@/components/quota-status";
import { DownloadBar, RunAgain } from "@/components/download-bar";
import { PreviewPanel } from "@/components/preview-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/src/config/copy";
import { toCsvByTable } from "@/src/export/format";
import { historyBackLink } from "@/src/ui/history-back";
import { historyBanner, readHistory } from "@/src/ui/history";
import type { RowSet, SchemaIr } from "@/src/schema/ir";
import { parseSchema } from "@/src/schema/parse";

function HistoryHeading() {
  const back = historyBackLink();

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href={back.href} />}
      >
        <ArrowLeftIcon />
        {back.label}
      </Button>
      <h1 className="text-xl font-semibold">{copy.historyTitle}</h1>
    </div>
  );
}

function irFromRows(rows: RowSet): SchemaIr {
  return {
    tables: Object.keys(rows).map((name) => ({
      name,
      columns: Object.keys(rows[name]?.[0] ?? {}).map((column) => ({
        name: column,
        dataType: "text",
        nullable: true,
        primaryKey: false,
        references: null,
      })),
    })),
  };
}

async function HistoryRunBody({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await readHistory(id);
  if (!result.ok) {
    return (
      <PageToast
        tone="error"
        message={
          result.status === 401 ? copy.signInTitle : copy.historyUnavailable
        }
      />
    );
  }

  const tables = Object.keys(result.run.rows);
  const namedTables = parseSchema(result.run.source).tables.map(
    (table) => table.name,
  );

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm">{historyBanner()}</p>
        <HistoryDeleteButton
          id={id}
          label={copy.historyDelete}
          redirectTo="/history"
        />
      </div>
      <RunAgain
        source={result.run.source}
        rowsPerTable={result.run.rowsPerTable}
        tables={namedTables.length > 0 ? namedTables : tables}
      />
      <PreviewPanel ir={irFromRows(result.run.rows)} rows={result.run.rows} />
      <DownloadBar
        tables={tables}
        sql={result.run.sql}
        json={result.run.json}
        csv={toCsvByTable(result.run.rows)}
      />
    </>
  );
}

export function RunView({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <HistoryHeading />
        <QuotaStatus />
      </div>
      <Suspense
        fallback={
          <Skeleton className="h-80 w-full motion-reduce:animate-none" />
        }
      >
        <HistoryRunBody params={params} />
      </Suspense>
    </main>
  );
}
