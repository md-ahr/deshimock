import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("uses layout-matching skeletons while signed-in pages stream", () => {
  const skeletons = readFileSync("components/loading-skeleton.tsx", "utf8");
  expect(skeletons).toContain("motion-reduce:animate-none");
  expect(skeletons).toContain("HistoryListSkeleton");
  expect(skeletons).toContain("TableHead");
  expect(skeletons).toContain("ProfileCardSkeleton");
  expect(skeletons).toContain("SettingsFormSkeleton");
  expect(skeletons).toContain("PreviewTableSkeleton");

  const historyFallback = readFileSync(
    "components/history-table.tsx",
    "utf8",
  ).slice(
    0,
    readFileSync("components/history-table.tsx", "utf8").indexOf(
      "async function HistoryRows",
    ),
  );
  expect(historyFallback).toContain("HistoryListSkeleton");
  expect(historyFallback).not.toContain("historyEmpty");
  expect(historyFallback).not.toContain("h-40 w-full");

  expect(readFileSync("components/profile-panel.tsx", "utf8")).toContain(
    "ProfileCardSkeleton",
  );
  expect(readFileSync("components/settings-panel.tsx", "utf8")).toContain(
    "SettingsFormSkeleton",
  );
  expect(readFileSync("components/run-view.tsx", "utf8")).toContain(
    "PreviewTableSkeleton",
  );
  expect(readFileSync("components/preview-panel.tsx", "utf8")).toContain(
    "PreviewTableSkeleton",
  );
});

it("covers signed-in routes with loading shells that import product components", () => {
  const files = [
    "app/history/loading.tsx",
    "app/history/[id]/loading.tsx",
    "app/profile/loading.tsx",
    "app/settings/loading.tsx",
  ];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    expect(source).toContain("@/components/");
    expect(source).not.toContain("<table");
    expect(source).not.toContain("<button");
    expect(source).not.toContain("<Skeleton");
  }
});
