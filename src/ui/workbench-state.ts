import { limits } from "../config/limits";
import { validatePaste } from "../schema/validate-paste";
import { validateRows } from "../schema/validate-rows";

export function defaultWorkbenchInputs(): {
  schema: string;
  schemaName: string;
  rows: number;
} {
  return { schema: "", schemaName: "", rows: limits.defaultRows };
}

export function workbenchState(input: {
  schema: string;
  schemaName: string;
  rows: number;
  phase: "idle" | "running" | "ready" | "error";
  signedIn?: boolean;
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

  const signedIn = input.signedIn ?? true;

  return {
    generateDisabled:
      input.schema.trim().length === 0 ||
      (signedIn && input.schemaName.trim().length === 0) ||
      message !== null ||
      input.phase === "running",
    message,
    showDownloads: input.phase === "ready",
  };
}
