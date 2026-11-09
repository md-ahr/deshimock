"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Button } from "@/components/ui/button";
import { routes } from "@/src/config/routes";
import { headerNavItems } from "@/src/ui/header-nav";
import { marketingCtas } from "@/src/ui/marketing";
import { pageFrame } from "@/src/ui/page-frame";
import { cn } from "cn";

export function AppHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <Suspense
      fallback={
        <AppHeaderChrome pathname={routes.workbench} signedIn={signedIn} />
      }
    >
      <AppHeaderWithPath signedIn={signedIn} />
    </Suspense>
  );
}

function AppHeaderWithPath({ signedIn }: { signedIn: boolean }) {
  return <AppHeaderChrome pathname={usePathname()} signedIn={signedIn} />;
}

function AppHeaderChrome({
  pathname,
  signedIn,
}: {
  pathname: string;
  signedIn: boolean;
}) {
  const nav = headerNavItems(pathname, signedIn);
  const ctas = marketingCtas(signedIn);

  return (
    <header className={pageFrame.header}>
      <div className={pageFrame.headerInner}>
        <div className="flex min-w-0 flex-wrap items-center gap-x-8 gap-y-3">
          <BrandMark />
          {nav.length > 1 ? (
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
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {signedIn ? <UserMenu /> : null}
          {!signedIn && ctas.secondary ? (
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href={ctas.secondary.href} />}
            >
              {ctas.secondary.label}
            </Button>
          ) : null}
          {!signedIn && ctas.primary ? (
            <Button
              nativeButton={false}
              render={<Link href={ctas.primary.href} />}
            >
              {ctas.primary.label}
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
