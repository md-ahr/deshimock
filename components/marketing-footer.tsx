import Link from "next/link";

import { BrandMark } from "@/components/brand-mark";
import { copy } from "@/src/config/copy";
import { marketingFooter, type MarketingSocialIcon } from "@/src/ui/marketing";

const linkClass =
  "inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline";

const socialPaths: Record<MarketingSocialIcon, string> = {
  facebook:
    "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  linkedin:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  twitter:
    "M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z",
};

function SocialIcon({ icon }: { icon: MarketingSocialIcon }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="currentColor"
    >
      <path d={socialPaths[icon]} />
    </svg>
  );
}

function FooterNav({
  title,
  links,
}: {
  title: string;
  links: ReturnType<typeof marketingFooter>["product"];
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-4">
      <p className="text-muted-foreground text-xs font-semibold tracking-[0.16em] uppercase">
        {title}
      </p>
      <ul className="flex flex-col gap-3">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a
                href={link.href}
                className={linkClass}
                rel="noreferrer"
                target="_blank"
              >
                {link.icon ? <SocialIcon icon={link.icon} /> : null}
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className={linkClass}>
                {link.label}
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
    <footer className="border-border border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-16">
        <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex max-w-sm flex-col gap-4">
            <BrandMark />
            <p className="text-muted-foreground text-sm leading-6">
              {footer.blurb}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-x-16 lg:shrink-0">
            <FooterNav
              title={copy.marketingFooterProduct}
              links={footer.product}
            />
            <FooterNav
              title={copy.marketingFooterAccount}
              links={footer.account}
            />
            <FooterNav
              title={copy.marketingFooterSocial}
              links={footer.social}
            />
          </div>
        </div>
        <div className="text-muted-foreground border-border flex flex-col items-center justify-between gap-4 border-t pt-8 text-xs sm:flex-row sm:gap-1">
          <p className="text-center sm:text-left">
            {footer.copyright} All rights reserved.
          </p>
          <div className="flex items-center justify-between gap-1">
            <Link
              href="/privacy"
              className="text-muted-foreground hover:underline"
            >
              Privacy Policy
            </Link>
            <span className="text-muted-foreground mx-1">|</span>
            <Link
              href="/terms"
              className="text-muted-foreground hover:underline"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
