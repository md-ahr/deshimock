import { Suspense } from "react";

import { WorkbenchFrame } from "@/components/workbench-frame";
import { PageToast } from "@/components/page-toast";
import { SettingsFormSkeleton } from "@/components/loading-skeleton";
import { SettingsForm } from "@/components/settings-form";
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
    <WorkbenchFrame>
      <div className="flex max-w-4xl flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold">{copy.settingsTitle}</h1>
          <p className="text-muted-foreground text-base">
            {copy.settingsHelper}
          </p>
        </div>
        <Suspense fallback={<SettingsFormSkeleton />}>
          <SettingsBody />
        </Suspense>
      </div>
    </WorkbenchFrame>
  );
}
