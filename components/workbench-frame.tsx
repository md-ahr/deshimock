import type { ReactNode } from "react";
import { Suspense } from "react";

import { AppHeader } from "@/components/app-header";
import { pageFrame } from "@/src/ui/page-frame";
import { hasSignedInSession } from "@/src/ui/marketing-session";

async function WorkbenchHeader() {
  return <AppHeader signedIn={await hasSignedInSession()} />;
}

export function WorkbenchFrame({ children }: { children: ReactNode }) {
  return (
    <div className={pageFrame.canvas}>
      <Suspense fallback={<AppHeader signedIn={false} />}>
        <WorkbenchHeader />
      </Suspense>
      <main className={pageFrame.main}>{children}</main>
    </div>
  );
}
