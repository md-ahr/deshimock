import { Suspense } from "react";
import { EyeIcon } from "lucide-react";
import Link from "next/link";

import { AppHeader } from "@/components/app-header";
import { HistoryDeleteButton } from "@/components/history-delete-button";
import { HistoryTime } from "@/components/history-time";
import { QuotaStatus } from "@/components/quota-status";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { copy } from "@/src/config/copy";
import { listHistory } from "@/src/ui/history";

function HistoryTableFallback() {
  return <Skeleton className="h-40 w-full motion-reduce:animate-none" />;
}

async function HistoryRows() {
  const result = await listHistory();
  const rows = result.ok ? result.rows : [];

  return (
    <>
      {rows.length === 0 ? (
        <p className="text-muted-foreground text-sm">{copy.historyEmpty}</p>
      ) : null}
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
          {rows.map((row) => (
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
    </>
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
