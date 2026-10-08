export type RunLease = {
  runId: string;
  backend: "memory" | "db";
};

export function createInflight(): {
  tryStart(userId: string): RunLease | null;
  finish(userId: string, lease: RunLease): void;
} {
  const active = new Map<string, RunLease>();

  return {
    tryStart(userId) {
      if (active.has(userId)) {
        return null;
      }
      const lease: RunLease = {
        runId: crypto.randomUUID(),
        backend: "memory",
      };
      active.set(userId, lease);
      return lease;
    },
    finish(userId, lease) {
      if (active.get(userId)?.runId === lease.runId) {
        active.delete(userId);
      }
    },
  };
}
