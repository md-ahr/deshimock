import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Button } from "@/components/ui/button";
import { marketingCtas } from "@/src/ui/marketing";

export function MarketingHeader({ signedIn }: { signedIn: boolean }) {
  const ctas = marketingCtas(signedIn);

  return (
    <header className="border-border bg-background sticky top-0 z-10 border-b">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {signedIn ? <UserMenu /> : null}
          {ctas.secondary ? (
            <Button
              variant="ghost"
              nativeButton={false}
              render={<Link href={ctas.secondary.href} />}
            >
              {ctas.secondary.label}
            </Button>
          ) : null}
          <Button
            nativeButton={false}
            render={<Link href={ctas.primary.href} />}
          >
            {ctas.primary.label}
          </Button>
        </div>
      </div>
    </header>
  );
}
