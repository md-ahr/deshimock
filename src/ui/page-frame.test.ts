import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { pageFrame } from "./page-frame";

const signedIn = [
  "components/history-table.tsx",
  "components/profile-panel.tsx",
  "components/settings-panel.tsx",
  "components/run-view.tsx",
  "components/page-skeleton.tsx",
];

it("shares the marketing header bar and content width", () => {
  expect(pageFrame.header).toContain("sticky");
  expect(pageFrame.header).toContain("top-0");
  expect(pageFrame.headerInner).toContain("min-h-16");
  expect(pageFrame.headerInner).toContain("max-w-6xl");
  expect(pageFrame.main).toContain("max-w-6xl");
  expect(pageFrame.main).not.toContain("max-w-7xl");

  for (const file of [
    "components/marketing-header.tsx",
    "components/public-shell.tsx",
    "components/app-header.tsx",
    "components/workbench-frame.tsx",
  ]) {
    expect(readFileSync(file, "utf8"), file).toContain("pageFrame");
  }

  for (const file of ["app/generate/page.tsx", ...signedIn]) {
    const source = readFileSync(file, "utf8");
    expect(source, file).toContain("WorkbenchFrame");
    expect(source, file).not.toContain("max-w-7xl");
  }

  expect(pageFrame.previewAside).toContain("sticky");
  expect(pageFrame.previewAside).toContain("min-[1280px]:");
});
