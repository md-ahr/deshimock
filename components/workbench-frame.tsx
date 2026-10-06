import type { ReactNode } from "react";

import { AppHeader } from "@/components/app-header";
import { pageFrame } from "@/src/ui/page-frame";

export function WorkbenchFrame({ children }: { children: ReactNode }) {
  return (
    <div className={pageFrame.canvas}>
      <AppHeader />
      <main className={pageFrame.main}>{children}</main>
    </div>
  );
}
