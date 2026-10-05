import { copy } from "./copy";

export function publicErrorMessage(kind: "config" | "run"): string {
  return kind === "config" ? copy.configFailure : copy.runFailure;
}
