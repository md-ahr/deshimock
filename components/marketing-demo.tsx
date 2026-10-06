"use client";

import { useState } from "react";

import { notifyAction } from "@/components/notify-action";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copy } from "@/src/config/copy";
import { marketingSample } from "@/src/ui/marketing";

function SampleTable({
  columns,
  rows,
}: {
  columns: readonly string[];
  rows: Array<Record<string, string | number | null>>;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column}>{column}</TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={String(row.id)}>
            {columns.map((column) => (
              <TableCell
                key={column}
                className={
                  column === "name" ? "max-w-xs whitespace-normal" : undefined
                }
              >
                {row[column] === null ? "" : String(row[column])}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export function MarketingDemo() {
  const [schemaKind, setSchemaKind] = useState<"sql" | "prisma">("sql");

  async function copySchema() {
    const text =
      schemaKind === "prisma" ? marketingSample.prisma : marketingSample.sql;
    try {
      await navigator.clipboard.writeText(text);
      notifyAction("success", copy.copied);
    } catch {
      notifyAction("error", copy.tryAgain);
    }
  }

  return (
    <div className="border-border bg-card overflow-hidden rounded-[var(--radius)] border">
      <Tabs
        value={schemaKind}
        onValueChange={(value) => {
          if (value === "sql" || value === "prisma") {
            setSchemaKind(value);
          }
        }}
      >
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
          <p className="text-muted-foreground font-mono text-xs">
            {copy.marketingSchema}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <TabsList>
              <TabsTrigger value="sql">{copy.marketingSql}</TabsTrigger>
              <TabsTrigger value="prisma">{copy.marketingPrisma}</TabsTrigger>
            </TabsList>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                void copySchema();
              }}
            >
              {copy.copySchema}
            </Button>
          </div>
        </div>
        <TabsContent value="sql" className="m-0">
          <pre className="max-h-64 overflow-auto p-4 font-mono text-[13px] leading-[1.5] [tab-size:2]">
            {marketingSample.sql}
          </pre>
        </TabsContent>
        <TabsContent value="prisma" className="m-0">
          <pre className="max-h-64 overflow-auto p-4 font-mono text-[13px] leading-[1.5] [tab-size:2]">
            {marketingSample.prisma}
          </pre>
        </TabsContent>
      </Tabs>
      <Tabs defaultValue="employees">
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-y px-3 py-2">
          <p className="text-muted-foreground font-mono text-xs">
            {copy.marketingSample}
          </p>
          <TabsList>
            <TabsTrigger value="employees">{copy.marketingSample}</TabsTrigger>
            <TabsTrigger value="payroll">{copy.marketingRelated}</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="employees" className="m-0">
          <SampleTable
            columns={marketingSample.employees.columns}
            rows={marketingSample.employees.rows}
          />
        </TabsContent>
        <TabsContent value="payroll" className="m-0">
          <p className="text-muted-foreground border-border border-b px-4 py-3 text-sm">
            {copy.marketingRelatedHelp}
          </p>
          <SampleTable
            columns={marketingSample.payroll.columns}
            rows={marketingSample.payroll.rows}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
