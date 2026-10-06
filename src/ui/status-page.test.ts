import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { copy } from "../config/copy";
import { publicErrorMessage } from "../config/public-error";
import {
  historyErrorStatus,
  historyNotFoundStatus,
  notFoundStatus,
  pageErrorStatus,
} from "./status-page";

it("keeps 404 and error copy on one card without leaking stack text", () => {
  const home = { href: "/", label: copy.backToHome };
  expect(notFoundStatus()).toEqual({
    code: "404",
    title: copy.notFoundTitle,
    body: copy.notFoundHelp,
    action: home,
  });
  expect(pageErrorStatus()).toEqual({
    title: publicErrorMessage("page"),
    body: copy.pageFailureHelp,
    retry: copy.tryAgain,
  });
  expect(pageErrorStatus().title).not.toContain("GEMINI");
  expect(pageErrorStatus().title).not.toContain("schema");
  expect(historyNotFoundStatus()).toEqual({
    code: "404",
    title: copy.historyUnavailable,
    body: copy.historyUnavailableHelp,
    action: home,
  });
  expect(historyErrorStatus()).toEqual({
    title: copy.historyLoadFailure,
    body: copy.historyLoadFailureHelp,
    retry: copy.tryAgain,
  });
});

it("mounts status screens from product components", () => {
  const notFound = readFileSync("app/not-found.tsx", "utf8");
  const errorPage = readFileSync("app/error.tsx", "utf8");
  const historyNotFound = readFileSync(
    "app/history/[id]/not-found.tsx",
    "utf8",
  );
  const historyError = readFileSync("app/history/[id]/error.tsx", "utf8");
  expect(notFound).toContain("<NotFoundPanel");
  expect(notFound).not.toContain("<button");
  expect(errorPage).toContain("StatusPanel");
  expect(errorPage).toContain("location.reload");
  expect(errorPage).not.toContain("error.message");
  expect(historyNotFound).toContain("<HistoryNotFoundPanel");
  expect(historyError).toContain("location.reload");
  const shell = readFileSync("components/public-shell.tsx", "utf8");
  const auth = readFileSync("components/auth-form.tsx", "utf8");
  const status = readFileSync("components/status-panel.tsx", "utf8");
  expect(shell).toContain("ThemeToggle");
  expect(shell).toContain("pageFrame");
  expect(shell).not.toContain("max-w-7xl");
  expect(shell).toContain("BrandMark");
  expect(shell).not.toContain("AppHeader");
  expect(shell).not.toContain("UserMenu");
  expect(shell).not.toContain("headerNavItems");
  expect(auth).toContain("<PublicShell");
  expect(status).toContain("<PublicShell");
});
