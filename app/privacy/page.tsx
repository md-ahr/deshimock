import { PrivacyContent } from "@/components/privacy-content";
import { legalPageMetadata } from "@/src/ui/legal";

export const metadata = legalPageMetadata("privacy");

export default function PrivacyPage() {
  return <PrivacyContent />;
}
