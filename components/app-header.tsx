"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { headerNavItems } from "@/src/ui/header-nav";
import { routes } from "@/src/config/routes";
import { cn } from "cn";

export function AppHeader() {
  return (
    <Suspense fallback={<AppHeaderChrome pathname={routes.workbench} />}>
      <AppHeaderWithPath />
    </Suspense>
  );
}

function AppHeaderWithPath() {
  return <AppHeaderChrome pathname={usePathname()} />;
}

function AppHeaderChrome({ pathname }: { pathname: string }) {
  const nav = headerNavItems(pathname);

  return (
    <header className="border-border border-b pb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-3">
          <BrandMark />
          <nav
            aria-label="Main"
            className="bg-card border-border flex items-center gap-1 rounded-lg border p-1"
          >
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm transition-colors",
                  item.active
                    ? "bg-muted text-foreground font-semibold"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
