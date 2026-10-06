"use client";

import { RotateCwIcon } from "lucide-react";

import { StatusPanel, StatusShell } from "@/components/status-panel";
import { Button } from "@/components/ui/button";
import { historyErrorStatus } from "@/src/ui/status-page";

export default function HistoryError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const status = historyErrorStatus();

  return (
    <StatusShell>
      <StatusPanel title={status.title} body={status.body}>
        <Button
          type="button"
          variant="outline"
          className="w-full cursor-pointer"
          onClick={() => {
            reset();
            window.location.reload();
          }}
        >
          <RotateCwIcon />
          {status.retry}
        </Button>
      </StatusPanel>
    </StatusShell>
  );
}
