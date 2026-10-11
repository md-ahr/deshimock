import { TermsContent } from "@/components/terms-content";
import { legalPageMetadata } from "@/src/ui/legal";

export const metadata = legalPageMetadata("terms");

export default function TermsPage() {
  return <TermsContent />;
}
