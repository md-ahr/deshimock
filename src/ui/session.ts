export type RunPhase = "idle" | "running" | "ready" | "error";

export type RunStep = { kind: "reading" } | { kind: "table"; table: string };

export type RunSession = {
  phase: RunPhase;
  step: RunStep;
};

let session: RunSession = { phase: "idle", step: { kind: "reading" } };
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
