export type CacheMetricEvent = "hit" | "miss" | "error";

const counts: Record<CacheMetricEvent, number> = {
  hit: 0,
  miss: 0,
  error: 0,
};

export function recordCacheMetric(event: CacheMetricEvent): void {
  counts[event] += 1;
}

export function cacheMetricSnapshot(): Record<CacheMetricEvent, number> {
  return { ...counts };
}

export function resetCacheMetrics(): void {
  counts.hit = 0;
  counts.miss = 0;
  counts.error = 0;
}
