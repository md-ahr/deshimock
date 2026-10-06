import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { historyBanner, sortHistory } from "./history";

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
  const source = readFileSync("src/ui/history.ts", "utf8");
  expect(source).toContain('"use cache"');
  expect(source).toContain("historyCacheTag");
  expect(source).toContain('cacheLife("minutes")');
  expect(source).toContain('cacheLife("hours")');
  expect(source).toContain('"use cache: private"');
  const cacheBlock = source.slice(
    source.indexOf("async function listHistoryByUserId"),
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
