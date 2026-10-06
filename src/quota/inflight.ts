export type RunLease = symbol;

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
      const lease = Symbol(userId);
      active.set(userId, lease);
      return lease;
    },
    finish(userId, lease) {
      if (active.get(userId) === lease) {
        active.delete(userId);
      }
    },
  };
}
