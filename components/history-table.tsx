import Link from "next/link";

import { AppHeader } from "@/components/app-header";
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

function formatTime(createdAt: string): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(createdAt));
}

export async function HistoryTable() {
  const result = await listHistory();
  const rows = result.ok ? result.rows : [];

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <h1 className="text-xl font-semibold">{copy.historyTitle}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Schema</TableHead>
            <TableHead>Rows per table</TableHead>
            <TableHead>Time</TableHead>
            <TableHead>Open</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.schemaName}</TableCell>
              <TableCell>{row.rowsPerTable}</TableCell>
              <TableCell>{formatTime(row.createdAt)}</TableCell>
              <TableCell>
                <Link
                  href={`/history/${row.id}`}
                  className="text-foreground underline"
                >
                  Open
                </Link>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </main>
  );
}
