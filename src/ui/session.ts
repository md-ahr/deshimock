import type { RowSet, SchemaIr } from "../schema/ir";

export type RunPhase = "idle" | "running" | "ready" | "error";

export type RunStep = { kind: "reading" } | { kind: "table"; table: string };

export type RunSession = {
  phase: RunPhase;
  step: RunStep;
  ir: SchemaIr | null;
  rows: RowSet;
  exports: { sql: string; json: string; csv: Record<string, string> } | null;
  runsLeft: number | null;
};

let session: RunSession = {
  phase: "idle",
  step: { kind: "reading" },
  ir: null,
  rows: {},
  exports: null,
  runsLeft: null,
};
const listeners = new Set<() => void>();

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSession(): RunSession {
  return session;
}

export function updateSession(next: Partial<RunSession>): void {
  session = { ...session, ...next };
  for (const listener of listeners) {
    listener();
  }
}
