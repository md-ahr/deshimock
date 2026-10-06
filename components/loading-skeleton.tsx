import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "cn";

function Pulse({ className }: { className?: string }) {
  return (
    <Skeleton
      aria-hidden
      className={cn("motion-reduce:animate-none", className)}
    />
  );
}

export function HistoryListSkeleton() {
  return (
    <Table aria-busy="true">
      <TableHeader>
        <TableRow>
          <TableHead>Schema</TableHead>
          <TableHead>Rows per table</TableHead>
          <TableHead>Time</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 5 }, (_, index) => (
          <TableRow key={index}>
            <TableCell>
              <Pulse className="h-4 w-32" />
            </TableCell>
            <TableCell>
              <Pulse className="h-4 w-10" />
            </TableCell>
            <TableCell>
              <Pulse className="h-4 w-36" />
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-1">
                <Pulse className="size-8" />
                <Pulse className="size-8" />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function ProfileCardSkeleton() {
  return (
    <Card className="gap-0" aria-busy="true">
      <CardHeader className="border-b">
        <div className="flex items-center gap-4">
          <Pulse className="size-12 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <Pulse className="h-5 w-40" />
            <Pulse className="h-4 w-56" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="divide-border divide-y">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
            >
              <Pulse className="h-3 w-24" />
              <Pulse className="h-4 w-48" />
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

export function SettingsFormSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className="border-border flex items-center gap-4 border-b pb-6">
        <Pulse className="size-12 rounded-full" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Pulse className="h-5 w-40" />
          <Pulse className="h-4 w-56" />
        </div>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <div className="flex flex-wrap gap-2 lg:flex-col">
          {Array.from({ length: 4 }, (_, index) => (
            <Pulse key={index} className="h-9 w-32 lg:w-full" />
          ))}
        </div>
        <div className="bg-card border-border flex flex-col gap-4 rounded-xl border p-6">
          <Pulse className="h-6 w-48" />
          <Pulse className="h-4 w-full" />
          <Pulse className="h-9 w-full" />
          <Pulse className="h-9 w-28 self-end" />
        </div>
      </div>
    </div>
  );
}

export function PreviewTableSkeleton({ progress }: { progress?: string }) {
  return (
    <Card className="min-h-80 gap-4 p-6" aria-busy="true">
      <div className="flex flex-col gap-4">
        {progress ? (
          <p aria-live="polite" className="text-sm">
            {progress}
          </p>
        ) : (
          <Pulse className="h-5 w-24" />
        )}
        <div className="flex gap-2">
          <Pulse className="h-8 w-24" />
          <Pulse className="h-8 w-28" />
          <Pulse className="h-8 w-20" />
        </div>
        <div className="flex flex-col gap-2">
          <Pulse className="h-8 w-full" />
          <Pulse className="h-8 w-full" />
          <Pulse className="h-8 w-full" />
          <Pulse className="h-8 w-3/4" />
        </div>
      </div>
    </Card>
  );
}
