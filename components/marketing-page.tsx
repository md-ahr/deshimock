import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import { Suspense, type ReactNode } from "react";

import { MarketingDemo } from "@/components/marketing-demo";
import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingHeader } from "@/components/marketing-header";
import { MarketingLimits } from "@/components/marketing-limits";
import { MarketingScreenshot } from "@/components/marketing-screenshot";
import { MarketingStats } from "@/components/marketing-stats";
import { MarketingWhy } from "@/components/marketing-why";
import { Button } from "@/components/ui/button";
import { copy } from "@/src/config/copy";
import { marketingHeroCta, marketingSample } from "@/src/ui/marketing";
import { hasSignedInSession } from "@/src/ui/marketing-session";
import { pageFrame } from "@/src/ui/page-frame";

function MarketingHeroCta({ signedIn }: { signedIn: boolean }) {
  const cta = marketingHeroCta(signedIn);

  return (
    <div className="pt-2">
      <Button
        nativeButton={false}
        render={<Link href={cta.href} />}
        className="ring-primary/25 h-12 gap-2 rounded-lg px-8 text-base font-semibold shadow-none ring-1 hover:bg-[color-mix(in_oklch,var(--primary),white_8%)] has-data-[icon=inline-end]:pr-7"
      >
        {cta.label}
        <ArrowRightIcon
          aria-hidden
          data-icon="inline-end"
          className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/button:translate-x-0"
        />
      </Button>
    </div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="text-muted-foreground text-xs font-semibold tracking-[0.16em] uppercase">
      {children}
    </p>
  );
}

function Section({
  title,
  help,
  children,
}: {
  title: string;
  help?: string;
  children: ReactNode;
}) {
  return (
    <section className="flex min-w-0 flex-col gap-8">
      <div className="flex max-w-2xl flex-col gap-2">
        <h2 className="text-3xl font-semibold tracking-tight">{title}</h2>
        {help ? (
          <p className="text-muted-foreground text-base">{help}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function ClosingCta({ signedIn }: { signedIn: boolean }) {
  if (signedIn) {
    return null;
  }
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-24 text-center">
      <h2 className="mb-8 text-4xl font-semibold tracking-tight text-balance">
        {copy.marketingFooterBlurb}
      </h2>
      <div className="flex justify-center">
        <MarketingHeroCta signedIn={signedIn} />
      </div>
    </section>
  );
}

async function HeaderWithSession() {
  return <MarketingHeader signedIn={await hasSignedInSession()} />;
}

async function HeroCtaWithSession() {
  return <MarketingHeroCta signedIn={await hasSignedInSession()} />;
}

async function ClosingWithSession() {
  return <ClosingCta signedIn={await hasSignedInSession()} />;
}

async function FooterWithSession() {
  return <MarketingFooter signedIn={await hasSignedInSession()} />;
}

function MarketingMain() {
  const steps = [copy.marketingStep1, copy.marketingStep2, copy.marketingStep3];
  return (
    <main>
      {/* Hero */}
      <section className="flex flex-col items-center gap-8 px-4 py-20 text-center">
        <div className="flex max-w-3xl flex-col items-center gap-6">
          <Eyebrow>{copy.productName}</Eyebrow>
          <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
            {copy.marketingTitle}
          </h1>
          <p className="text-muted-foreground max-w-xl text-base sm:text-lg">
            {copy.marketingHelp}
          </p>
          <Suspense fallback={<MarketingHeroCta signedIn={false} />}>
            <HeroCtaWithSession />
          </Suspense>
        </div>
        <div className="mt-12 w-full max-w-6xl">
          <MarketingScreenshot
            src="/brand/marketing-product-dark.jpg"
            alt="DeshiMock Workbench"
            width={1200}
            height={800}
            priority
          />
        </div>
      </section>

      <section className="mx-auto w-full max-w-4xl px-4 pb-16">
        <div className="mb-12 flex flex-col gap-6 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">
            {copy.marketingDemo}
          </h2>
          <p className="text-muted-foreground text-base">
            {copy.marketingDemoHelp}
          </p>
        </div>
        <MarketingDemo />
      </section>

      <MarketingStats />

      {/* Feature A */}
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-32 md:flex-row md:items-center">
        <div className="flex flex-1 flex-col gap-4">
          <h2 className="text-4xl font-semibold tracking-tight">
            Authentic Bangladesh Data
          </h2>
          <p className="text-muted-foreground text-xl">
            Generate culturally accurate names, phone numbers, districts, and
            NIDs instantly.
          </p>
        </div>
        <div className="flex-1">
          <MarketingScreenshot
            src="/brand/marketing-locale-dark.jpg"
            alt="Bangladesh Locale Data"
            width={600}
            height={400}
          />
        </div>
      </section>

      {/* Feature B */}
      <section className="mx-auto flex w-full max-w-6xl flex-col-reverse gap-16 px-4 py-32 md:flex-row md:items-center">
        <div className="flex-1">
          <MarketingScreenshot
            src="/brand/marketing-flow.jpg"
            alt="Seamless Generation Flow"
            width={600}
            height={400}
          />
        </div>
        <div className="flex flex-1 flex-col gap-4">
          <h2 className="text-4xl font-semibold tracking-tight">
            Seamless Generation
          </h2>
          <p className="text-muted-foreground text-xl">
            Paste your SQL or Prisma. We parse it safely without executing
            anything, preserving your foreign keys.
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="border-border mx-auto w-full max-w-6xl border-t px-4 py-24">
        <div className="flex flex-col gap-12">
          <Section title={copy.marketingHow}>
            <ol className="grid list-none grid-cols-1 gap-8 sm:grid-cols-3">
              {steps.map((step, index) => (
                <li
                  key={step}
                  className="border-border flex flex-col gap-4 border-l pl-6"
                >
                  <p className="text-muted-foreground font-mono text-xl">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <p className="text-xl font-semibold tracking-tight text-pretty">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </Section>
        </div>
      </section>

      {/* Code Outputs */}
      <section className="border-border mx-auto w-full max-w-6xl border-t px-4 py-24">
        <Section title={copy.marketingDownloads}>
          <div className="grid grid-cols-1 gap-6 min-[1280px]:grid-cols-3">
            {(
              [
                [".sql", marketingSample.insert],
                [".json", marketingSample.json],
                [".csv", marketingSample.csv],
              ] as const
            ).map(([label, body]) => (
              <div
                key={label}
                className="bg-card border-border flex min-w-0 flex-col overflow-hidden rounded-lg border"
              >
                <p className="text-muted-foreground border-border border-b px-4 py-3 font-mono text-xs">
                  {label}
                </p>
                <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-normal tab-2">
                  {body}
                </pre>
              </div>
            ))}
          </div>
        </Section>
      </section>

      <MarketingWhy />

      <MarketingLimits />

      <Suspense fallback={<ClosingCta signedIn={false} />}>
        <ClosingWithSession />
      </Suspense>
      <Suspense fallback={<MarketingFooter signedIn={false} />}>
        <FooterWithSession />
      </Suspense>
    </main>
  );
}

export function MarketingPage() {
  return (
    <div className={pageFrame.canvas}>
      <Suspense fallback={<MarketingHeader signedIn={false} />}>
        <HeaderWithSession />
      </Suspense>
      <MarketingMain />
    </div>
  );
}
