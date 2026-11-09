import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import {
  accountDeleteTargets,
  historyCacheTag,
  historyRunCacheTag,
  historyWriteTargets,
  profileCacheTag,
  profileWriteTargets,
} from "./cache-tags";

it("names user-scoped tags and lists write revalidation targets", () => {
  expect(historyCacheTag("u1")).toBe("history:u1");
  expect(historyRunCacheTag("r1")).toBe("history-run:r1");
  expect(profileCacheTag("u1")).toBe("profile:u1");
  expect(historyWriteTargets("u1")).toEqual({
    tags: ["history:u1"],
    paths: ["/history"],
  });
  expect(historyWriteTargets("u1", "r1")).toEqual({
    tags: ["history:u1", "history-run:r1"],
    paths: ["/history", "/history/r1"],
  });
  expect(profileWriteTargets("u1")).toEqual({
    tags: ["profile:u1"],
    paths: ["/profile", "/settings"],
  });
  expect(accountDeleteTargets("u1")).toEqual({
    tags: ["profile:u1", "history:u1"],
    paths: ["/profile", "/settings", "/history"],
  });
});

it("opts the app into Cache Components on Node builds", () => {
  const config = readFileSync("next.config.ts", "utf8");
  expect(config).toContain("cacheComponents: !cloudflare");
  expect(config).toContain("partialPrefetching: !cloudflare");
  expect(config).toContain("isCloudflareDeploy");
});

it("keeps pages and the root layout free of cookies()", () => {
  const blocked = [
    "app/layout.tsx",
    "app/page.tsx",
    "app/generate/page.tsx",
    "app/login/page.tsx",
    "app/signup/page.tsx",
    "app/forgot-password/page.tsx",
    "app/reset-password/page.tsx",
    "app/history/page.tsx",
    "app/history/[id]/page.tsx",
    "app/profile/page.tsx",
    "app/settings/page.tsx",
  ];
  for (const file of blocked) {
    expect(readFileSync(file, "utf8")).not.toContain("cookies(");
  }
});
