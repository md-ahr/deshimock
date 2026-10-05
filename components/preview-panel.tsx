"use client";

import { useSyncExternalStore } from "react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/src/config/copy";
import { progressLabel } from "@/src/ui/progress";
import { getSession, subscribeSession } from "@/src/ui/session";

export function PreviewPanel() {
  const session = useSyncExternalStore(
    subscribeSession,
    getSession,
    getSession,
  );

  return (
    <Card className="min-h-80 p-6">
      {session.phase === "running" ? (
        <div className="flex flex-col gap-4">
          <p aria-live="polite" className="text-sm">
            {progressLabel(session.step)}
          </p>
          <Skeleton className="h-8 w-full motion-reduce:animate-none" />
          <Skeleton className="h-8 w-full motion-reduce:animate-none" />
          <Skeleton className="h-8 w-3/4 motion-reduce:animate-none" />
        </div>
      ) : (
        <p className="text-sm">{copy.emptyPreview}</p>
      )}
    </Card>
  );
}
