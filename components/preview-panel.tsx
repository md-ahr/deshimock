"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Table2Icon } from "lucide-react";

import { PreviewTableSkeleton } from "@/components/loading-skeleton";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DownloadBar } from "@/components/download-bar";
import { copy } from "@/src/config/copy";
import { toCsvByTable } from "@/src/export/format";
import type { RowSet, SchemaIr } from "@/src/schema/ir";
import { previewTabs } from "@/src/ui/preview";
import { progressLabel } from "@/src/ui/progress";
import { getSession, subscribeSession } from "@/src/ui/session";

function cellText(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

export function PreviewPanel(
  props: {
    ir?: SchemaIr;
    rows?: RowSet;
    exports?: { sql: string; json: string; csv: Record<string, string> };
  } = {},
) {
  const session = useSyncExternalStore(
    subscribeSession,
    getSession,
    getSession,
  );
  const saved = props.ir !== undefined && props.rows !== undefined;
  const ir = saved ? props.ir : session.ir;
  const rows = saved ? props.rows : session.rows;
  const phase = saved ? "ready" : session.phase;
  const exports = saved ? props.exports : session.exports;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tabs = ir ? previewTabs(ir, rows ?? {}) : [];

  useEffect(() => {
    if (phase === "ready") {
      headingRef.current?.focus();
    }
  }, [phase]);

  if (phase === "running") {
    return <PreviewTableSkeleton progress={progressLabel(session.step)} />;
  }

  if (phase !== "ready" || tabs.length === 0) {
    return (
      <Card className="flex min-h-80 items-center justify-center p-6">
        <div className="flex max-w-xs flex-col items-center gap-3 text-center">
          <Table2Icon
            aria-hidden
            className="text-muted-foreground size-8 stroke-[1.5]"
          />
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold">{copy.emptyPreview}</p>
            <p className="text-muted-foreground text-sm">
              {copy.emptyPreviewHelp}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="min-h-80 gap-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="text-sm font-semibold outline-none"
        >
          {copy.ready}
        </h2>
        {exports ? (
          <DownloadBar
            tables={tabs.map((tab) => tab.table)}
            sql={exports.sql}
            json={exports.json}
            csv={toCsvByTable(rows ?? {})}
          />
        ) : null}
      </div>
      <Tabs defaultValue={tabs[0]?.table}>
        <TabsList>
          {tabs.map((tab) => (
            <TabsTrigger key={tab.table} value={tab.table}>
              {tab.table}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) => {
          const columns = Object.keys(tab.rows[0] ?? {});
          return (
            <TabsContent key={tab.table} value={tab.table}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      {columns.map((column) => (
                        <th key={column} className="px-2 py-2 font-semibold">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tab.rows.map((row, index) => (
                      <tr key={index}>
                        {columns.map((column) => {
                          const text = cellText(row[column]);
                          return (
                            <td key={column} className="px-2 py-2">
                              <span
                                title={text}
                                className="block max-w-48 truncate"
                              >
                                {text}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </Card>
  );
}
