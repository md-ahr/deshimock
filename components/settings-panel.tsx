import { Suspense } from "react";

import { AppHeader } from "@/components/app-header";
import { PageToast } from "@/components/page-toast";
import { SettingsForm } from "@/components/settings-form";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/src/config/copy";
import { loadProfile } from "@/src/ui/profile";

async function SettingsBody() {
  const profile = await loadProfile();
  return (
    <>
      {profile.ok ? null : (
        <PageToast tone="error" message={copy.profileUnavailable} />
      )}
      <SettingsForm fields={profile.ok ? profile.fields : null} />
    </>
  );
}

export function SettingsPanel() {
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
        <Suspense
          fallback={
            <Skeleton className="h-80 w-full motion-reduce:animate-none" />
          }
        >
          <SettingsBody />
        </Suspense>
      </div>
    </main>
  );
}
