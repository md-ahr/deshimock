import { Suspense } from "react";
import { EyeIcon, HistoryIcon } from "lucide-react";
import Link from "next/link";

import { AppHeader } from "@/components/app-header";
import { HistoryDeleteButton } from "@/components/history-delete-button";
import { HistoryTime } from "@/components/history-time";
import { HistoryListSkeleton } from "@/components/loading-skeleton";
import { QuotaStatus } from "@/components/quota-status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { copy } from "@/src/config/copy";
import { routes } from "@/src/config/routes";
import { historyListView, listHistory } from "@/src/ui/history";

function HistoryTableFallback() {
  return <HistoryListSkeleton />;
}

async function HistoryRows() {
  const result = await listHistory();
  const view = historyListView(result.ok ? result.rows : []);

  if (view.kind === "empty") {
    return (
      <Card className="flex min-h-80 items-center justify-center p-6">
        <div className="flex max-w-xs flex-col items-center gap-4 text-center">
          <HistoryIcon
            aria-hidden
            className="text-muted-foreground size-8 stroke-[1.5]"
          />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">{copy.historyEmpty}</p>
            <p className="text-muted-foreground text-sm">
              {copy.historyEmptyHelp}
            </p>
          </div>
          <Button
            variant="default"
            nativeButton={false}
            render={<Link href={routes.workbench} />}
          >
            {copy.navGenerate}
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Schema</TableHead>
          <TableHead>Rows per table</TableHead>
          <TableHead>Time</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {view.rows.map((row) => (
          <TableRow key={row.id}>
            <TableCell>{row.schemaName}</TableCell>
            <TableCell>{row.rowsPerTable}</TableCell>
            <TableCell>
              <HistoryTime createdAt={row.createdAt} />
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  nativeButton={false}
                  aria-label={copy.historyView}
                  render={<Link href={`/history/${row.id}`} />}
                >
                  <EyeIcon />
                </Button>
                <HistoryDeleteButton id={row.id} label={copy.historyDelete} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function HistoryTable() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold">{copy.historyTitle}</h1>
          <p className="text-muted-foreground text-sm">
            {copy.historyRetention}
          </p>
        </div>
        <QuotaStatus />
      </div>
      <Suspense fallback={<HistoryTableFallback />}>
        <HistoryRows />
      </Suspense>
    </main>
  );
}
