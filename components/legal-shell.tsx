import { Suspense, type ReactNode } from "react";

import { MarketingFooter } from "@/components/marketing-footer";
import { MarketingHeader } from "@/components/marketing-header";
import { hasSignedInSession } from "@/src/ui/marketing-session.cached";
import { pageFrame } from "@/src/ui/page-frame";

async function HeaderWithSession() {
  return <MarketingHeader signedIn={await hasSignedInSession()} />;
}

async function FooterWithSession() {
  return <MarketingFooter signedIn={await hasSignedInSession()} />;
}

export function LegalShell({ children }: { children: ReactNode }) {
  return (
    <div className={pageFrame.canvas}>
      <Suspense fallback={<MarketingHeader signedIn={false} />}>
        <HeaderWithSession />
      </Suspense>
      <main className={`${pageFrame.main} pb-16`}>{children}</main>
      <Suspense fallback={<MarketingFooter signedIn={false} />}>
        <FooterWithSession />
      </Suspense>
    </div>
  );
}
