import { AppHeader } from "@/components/app-header";
import {
  HistoryListSkeleton,
  PreviewTableSkeleton,
  ProfileCardSkeleton,
  SettingsFormSkeleton,
} from "@/components/loading-skeleton";
import { QuotaStatus } from "@/components/quota-status";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/src/config/copy";
import { cn } from "cn";

function Pulse({ className }: { className?: string }) {
  return (
    <Skeleton
      aria-hidden
      className={cn("motion-reduce:animate-none", className)}
    />
  );
}

export function HistoryPageSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold">{copy.historyTitle}</h1>
          <p className="text-muted-foreground text-sm">
            {copy.historyRetention}
          </p>
        </div>
        <QuotaStatus />
      </div>
      <HistoryListSkeleton />
    </main>
  );
}

export function HistoryRunPageSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Pulse className="h-8 w-24" />
          <h1 className="text-xl font-semibold">{copy.historyTitle}</h1>
        </div>
        <QuotaStatus />
      </div>
      <Pulse className="h-5 w-56" />
      <PreviewTableSkeleton />
    </main>
  );
}

export function ProfilePageSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <section className="flex w-full max-w-2xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold">{copy.profileTitle}</h1>
          <p className="text-muted-foreground text-base">
            {copy.profileHelper}
          </p>
        </div>
        <ProfileCardSkeleton />
      </section>
    </main>
  );
}

export function SettingsPageSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <div className="flex max-w-4xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold">{copy.settingsTitle}</h1>
          <p className="text-muted-foreground text-base">
            {copy.settingsHelper}
          </p>
        </div>
        <SettingsFormSkeleton />
      </div>
    </main>
  );
}
