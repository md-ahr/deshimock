export function createInflight(): {
  tryStart(userId: string): boolean;
  finish(userId: string): void;
} {
  const active = new Set<string>();

  return {
    tryStart(userId) {
      if (active.has(userId)) {
        return false;
      }
      active.add(userId);
      return true;
    },
    finish(userId) {
      active.delete(userId);
    },
  };
}
