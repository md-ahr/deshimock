import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { BrandMark } from "@/components/brand-mark";
import { copy } from "@/src/config/copy";
import {
  marketingCopyright,
  marketingFooter,
  type MarketingSocialIcon,
} from "@/src/ui/marketing";
import { cn } from "cn";

const socialPaths: Record<MarketingSocialIcon, string> = {
  github:
    "M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z",
  facebook:
    "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  twitter:
    "M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z",
};

const footerLinkClass =
  "group inline-flex w-fit max-w-full items-center gap-2.5 rounded-md py-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

async function CopyrightLine() {
  await connection();
  return <>{marketingCopyright()} All rights reserved.</>;
}

function SocialIcon({ icon }: { icon: MarketingSocialIcon }) {
  return (
    <span
      className="border-border bg-background/60 text-muted-foreground group-hover:border-border group-hover:bg-muted/50 group-hover:text-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-md border transition-colors"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor">
        <path d={socialPaths[icon]} />
      </svg>
    </span>
  );
}

function FooterNav({
  title,
  links,
  align = "start",
  layout = "stack",
}: {
  title: string;
  links: ReturnType<typeof marketingFooter>["account"];
  align?: "start" | "center";
  layout?: "stack" | "grid2";
}) {
  const centered = align === "center";
  const grid2 = layout === "grid2";

  return (
    <nav
      aria-label={title}
      className={cn(
        "flex flex-col gap-5",
        grid2 ? "min-w-74 sm:min-w-84" : "min-w-36",
        centered && "items-center text-center",
      )}
    >
      <p className="text-foreground/80 text-xs font-semibold tracking-[0.14em] uppercase">
        {title}
      </p>
      <ul
        className={cn(
          "w-full",
          grid2
            ? "grid grid-cols-2 gap-x-6 gap-y-2"
            : cn("flex flex-col gap-1", centered && "items-center"),
        )}
      >
        {links.map((link) => (
          <li
            key={`${link.href}-${link.label}`}
            className={cn(
              grid2 && "min-w-0",
              centered && !grid2 && "flex w-full justify-center",
            )}
          >
            {link.external ? (
              <a
                href={link.href}
                className={cn(footerLinkClass, grid2 && "w-full min-w-0")}
                rel="noreferrer"
                target="_blank"
              >
                {link.icon ? <SocialIcon icon={link.icon} /> : null}
                <span className={cn(grid2 && "truncate")}>{link.label}</span>
              </a>
            ) : (
              <Link
                href={link.href}
                className={cn(footerLinkClass, grid2 && "w-full min-w-0")}
              >
                <span className={cn(grid2 && "truncate")}>{link.label}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MarketingFooter({ signedIn }: { signedIn: boolean }) {
  const footer = marketingFooter(signedIn);

  return (
    <footer className="border-border bg-card/30 border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,17.5rem)_1fr] lg:items-start lg:gap-16">
          <div className="flex max-w-sm flex-col gap-5">
            <BrandMark />
            <p className="text-muted-foreground text-sm leading-relaxed text-pretty">
              {footer.blurb}
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              {copy.marketingTrust}
            </p>
          </div>
          <div className="flex flex-col items-start gap-10 sm:flex-row sm:justify-around sm:gap-x-16 lg:gap-x-20">
            <FooterNav
              title={copy.marketingFooterAccount}
              links={footer.account}
            />
            <FooterNav
              title={copy.marketingFooterSocial}
              links={footer.social}
              layout="grid2"
            />
          </div>
        </div>
        <div className="text-muted-foreground border-border/80 flex flex-col items-center justify-between gap-6 border-t pt-8 text-xs sm:flex-row">
          <p className="text-center sm:text-left">
            <Suspense fallback={`© ${copy.productName} All rights reserved.`}>
              <CopyrightLine />
            </Suspense>
          </p>
          <nav
            aria-label="Legal"
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
            <Link
              href="/privacy"
              className="hover:text-foreground focus-visible:ring-ring/50 transition-colors focus-visible:ring-3 focus-visible:outline-none"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-foreground focus-visible:ring-ring/50 transition-colors focus-visible:ring-3 focus-visible:outline-none"
            >
              Terms of Service
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
