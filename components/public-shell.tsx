import type { ReactNode } from "react";
import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { copy } from "@/src/config/copy";

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <header className="border-border border-b pb-6">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="text-base font-semibold tracking-tight">
            {copy.productName}
          </Link>
          <ThemeToggle />
        </div>
      </header>
      {children}
    </main>
  );
}
