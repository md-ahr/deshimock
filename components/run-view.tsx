import { AppHeader } from "@/components/app-header";
import { DownloadBar } from "@/components/download-bar";
import { PreviewPanel } from "@/components/preview-panel";
import { historyBanner, readHistory } from "@/src/ui/history";
import type { RowSet, SchemaIr } from "@/src/schema/ir";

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

export async function RunView({ id }: { id: string }) {
  const result = await readHistory(id);
  if (!result.ok) {
    return (
      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
        <AppHeader />
        <p className="text-sm">
          {result.status === 401 ? "Sign in" : "This run is not available."}
        </p>
      </main>
    );
  }

  const tables = Object.keys(result.run.rows);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <p className="text-sm">{historyBanner()}</p>
      <PreviewPanel ir={irFromRows(result.run.rows)} rows={result.run.rows} />
      <DownloadBar
        tables={tables}
        sql={result.run.sql}
        json={result.run.json}
        csv={result.run.csv}
      />
    </main>
  );
}
