import { limits } from "../config/limits";
import { validatePaste } from "../schema/validate-paste";
import { validateRows } from "../schema/validate-rows";

export function defaultWorkbenchInputs(): { schema: string; rows: number } {
  return { schema: "", rows: limits.defaultRows };
}

export function workbenchState(input: {
  schema: string;
  rows: number;
  phase: "idle" | "running" | "ready" | "error";
}): {
  generateDisabled: boolean;
  message: string | null;
  showDownloads: boolean;
} {
  const paste = validatePaste(input.schema);
  const rowCount = validateRows(input.rows);
  const message = !paste.ok
    ? paste.message
    : !rowCount.ok
      ? rowCount.message
      : null;

  return {
    generateDisabled:
      input.schema.trim().length === 0 ||
      message !== null ||
      input.phase === "running",
    message,
    showDownloads: input.phase === "ready",
  };
}
