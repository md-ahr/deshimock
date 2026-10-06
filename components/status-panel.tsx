import type { ReactNode } from "react";
import Link from "next/link";
import { HouseIcon } from "lucide-react";

import { PublicShell } from "@/components/public-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  historyNotFoundStatus,
  notFoundStatus,
  type StatusAction,
} from "@/src/ui/status-page";

export function StatusShell({ children }: { children: ReactNode }) {
  return <PublicShell>{children}</PublicShell>;
}

export function StatusPanel({
  code,
  title,
  body,
  children,
}: {
  code?: string;
  title: string;
  body?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
      <Card className="gap-6 p-6 text-center">
        {code ? <p className="text-muted-foreground text-5xl">{code}</p> : null}
        <div className="flex flex-col gap-2">
          <h1
            className="text-xl font-semibold"
            {...(body
              ? {}
              : { role: "alert" as const, "aria-live": "assertive" as const })}
          >
            {title}
          </h1>
          {body ? (
            <p
              className="text-muted-foreground text-base"
              role="alert"
              aria-live="assertive"
            >
              {body}
            </p>
          ) : null}
        </div>
        {children}
      </Card>
    </div>
  );
}

export function StatusHomeButton({ action }: { action: StatusAction }) {
  return (
    <Button
      variant="outline"
      nativeButton={false}
      className="w-full cursor-pointer"
      render={<Link href={action.href} />}
    >
      <HouseIcon />
      {action.label}
    </Button>
  );
}

export function NotFoundPanel() {
  const status = notFoundStatus();

  return (
    <StatusShell>
      <StatusPanel code={status.code} title={status.title} body={status.body}>
        <StatusHomeButton action={status.action} />
      </StatusPanel>
    </StatusShell>
  );
}

export function HistoryNotFoundPanel() {
  const status = historyNotFoundStatus();

  return (
    <StatusShell>
      <StatusPanel code={status.code} title={status.title} body={status.body}>
        <StatusHomeButton action={status.action} />
      </StatusPanel>
    </StatusShell>
  );
}
