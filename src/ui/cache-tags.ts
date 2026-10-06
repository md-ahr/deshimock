export function historyCacheTag(userId: string): string {
  return `history:${userId}`;
}

export function historyRunCacheTag(id: string): string {
  return `history-run:${id}`;
}

export function profileCacheTag(userId: string): string {
  return `profile:${userId}`;
}

export function historyWriteTargets(
  userId: string,
  runId?: string,
): { tags: string[]; paths: string[] } {
  if (runId === undefined) {
    return { tags: [historyCacheTag(userId)], paths: ["/history"] };
  }
  return {
    tags: [historyCacheTag(userId), historyRunCacheTag(runId)],
    paths: ["/history", `/history/${runId}`],
  };
}

export function profileWriteTargets(userId: string): {
  tags: string[];
  paths: string[];
} {
  return {
    tags: [profileCacheTag(userId)],
    paths: ["/profile", "/settings"],
  };
}

export function accountDeleteTargets(userId: string): {
  tags: string[];
  paths: string[];
} {
  return {
    tags: [profileCacheTag(userId), historyCacheTag(userId)],
    paths: ["/profile", "/settings", "/history"],
  };
}
