import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { historyBanner, historyListView, sortHistory } from "./history";

it("centers the history empty state with an icon and Generate", () => {
  expect(copy.historyEmpty).toBe("No saved runs yet.");
  expect(copy.historyEmptyHelp).toBe(
    "Generate mock data on the workbench first.",
  );
  const source = readFileSync("components/history-table.tsx", "utf8");
  const emptyBranch = source.slice(
    source.indexOf('view.kind === "empty"'),
    source.indexOf("<Table>"),
  );
  expect(emptyBranch).toContain("HistoryIcon");
  expect(emptyBranch).toContain("historyEmpty");
  expect(emptyBranch).toContain("historyEmptyHelp");
  expect(emptyBranch).toContain("navGenerate");
  expect(emptyBranch).toContain("items-center");
  expect(emptyBranch).toContain("justify-center");
  expect(emptyBranch).toContain("text-center");
  expect(emptyBranch).not.toContain("TableHeader");
});

it("hides history table chrome when there are no runs", () => {
  expect(historyListView([])).toEqual({ kind: "empty" });
  expect(
    historyListView([
      {
        id: "1",
        schemaName: "employees",
        rowsPerTable: 20,
        createdAt: "2026-10-05T00:00:00.000Z",
      },
    ]),
  ).toEqual({
    kind: "table",
    rows: [
      {
        id: "1",
        schemaName: "employees",
        rowsPerTable: 20,
        createdAt: "2026-10-05T00:00:00.000Z",
      },
    ],
  });
  const source = readFileSync("components/history-table.tsx", "utf8");
  expect(source).toContain("historyListView");
  expect(source).toMatch(/view\.kind === "empty"/);
  const emptyBranch = source.slice(
    source.indexOf('view.kind === "empty"'),
    source.indexOf("<Table>"),
  );
  expect(emptyBranch).toContain("historyEmpty");
  expect(emptyBranch).not.toContain("TableHeader");
});

it("sorts newest first and does not call Gemini on reopen", () => {
  expect(historyBanner()).toBe("Saved run. No new generation.");
  expect(
    sortHistory([
      { createdAt: "2026-10-05T00:00:00.000Z", id: "old" },
      { createdAt: "2026-10-05T01:00:00.000Z", id: "new" },
    ]).map((row) => row.id),
  ).toEqual(["new", "old"]);
  const detail = readFileSync("app/api/history/[id]/route.ts", "utf8");
  const list = readFileSync("app/api/history/route.ts", "utf8");
  expect(detail).not.toContain("gemini");
  expect(detail).not.toContain("generateTable");
  expect(list).not.toContain("gemini");
  expect(list).not.toContain("generateTable");
  const history = readFileSync("src/ui/history.ts", "utf8");
  expect(history).toContain("matchingSavedRun");
  expect(history).toContain("findSavedRun");
});

it("caches history by user id and keeps time outside the cache", () => {
  const source = readFileSync("src/ui/history.cache.ts", "utf8");
  expect(source).toContain('"use cache"');
  expect(source).toContain("historyCacheTag");
  expect(source).toContain('cacheLife("minutes")');
  expect(source).toContain('cacheLife("hours")');
  expect(source).toContain('"use cache: private"');
  const cacheBlock = source.slice(
    source.indexOf("export async function listHistoryByUserId"),
  );
  expect(cacheBlock).not.toContain("new Date()");
  expect(
    cacheBlock.slice(0, cacheBlock.indexOf("export async function")),
  ).not.toContain("purgeExpiredHistory");
});

it("expires history caches from the history route handlers", () => {
  const list = readFileSync("app/api/history/route.ts", "utf8");
  const detail = readFileSync("app/api/history/[id]/route.ts", "utf8");
  expect(list).toContain("revalidateTag");
  expect(list).toContain("expire: 0");
  expect(list).toContain("historyWriteTargets");
  expect(detail).toContain("revalidateTag");
  expect(detail).toContain("historyWriteTargets");
  expect(list).not.toContain("updateTag");
  expect(detail).not.toContain("updateTag");
});

it("pushes history params and list reads behind Suspense", () => {
  const page = readFileSync("app/history/[id]/page.tsx", "utf8");
  const table = readFileSync("components/history-table.tsx", "utf8");
  const run = readFileSync("components/run-view.tsx", "utf8");
  expect(page).not.toContain("await params");
  expect(page).toContain("<RunView");
  expect(table).toContain("Suspense");
  expect(run).toContain("Suspense");
});

it("turns a missing history run into not-found and sends unsigned users to login", () => {
  const run = readFileSync("components/run-view.tsx", "utf8");
  expect(run).toContain("notFound(");
  expect(run).toContain('redirect("/login")');
  expect(run).not.toContain("PageToast");
  expect(run).not.toContain("historyUnavailable");
});
