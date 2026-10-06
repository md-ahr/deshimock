"use client";

import { formatHistoryTime } from "@/src/ui/history-time";

export function HistoryTime({ createdAt }: { createdAt: string }) {
  const label = formatHistoryTime(createdAt, {
    locales: typeof navigator === "undefined" ? "en" : navigator.languages,
    timeZone: Temporal.Now.timeZoneId(),
  });

  return (
    <time
      dateTime={createdAt}
      className="whitespace-nowrap tabular-nums"
      suppressHydrationWarning
    >
      {label}
    </time>
  );
}
