import { copy } from "./copy";

export function publicErrorMessage(kind: "config" | "run" | "page"): string {
  if (kind === "config") {
    return copy.configFailure;
  }
  if (kind === "page") {
    return copy.pageFailure;
  }
  return copy.runFailure;
}
