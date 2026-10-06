import type { ReactNode } from "react";

import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { pageFrame } from "@/src/ui/page-frame";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className={pageFrame.canvas}>
      <header className={pageFrame.header}>
        <div className={pageFrame.headerInner}>
          <BrandMark />
          <ThemeToggle />
        </div>
      </header>
      <main className={pageFrame.main}>{children}</main>
    </div>
  );
}
