import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { Button } from "@/components/ui/button";
import { marketingCtas } from "@/src/ui/marketing";
import { pageFrame } from "@/src/ui/page-frame";

export function MarketingHeader({ signedIn }: { signedIn: boolean }) {
  const ctas = marketingCtas(signedIn);

  return (
    <header className={pageFrame.header}>
      <div className={pageFrame.headerInner}>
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
          {ctas.primary ? (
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
