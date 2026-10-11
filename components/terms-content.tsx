import { LegalDocument, LegalSection } from "@/components/legal-document";
import { LegalShell } from "@/components/legal-shell";
import { copy } from "@/src/config/copy";
import { quotaTiers } from "@/src/config/limits";

export function TermsContent() {
  const contact = copy.legalContactEmail;

  return (
    <LegalShell>
      <LegalDocument title="Terms of Service">
        <LegalSection title="Agreement">
          <p>
            By accessing or using {copy.productName}, you agree to these Terms
            of Service. If you do not agree, do not use the service.
          </p>
        </LegalSection>

        <LegalSection title="Acceptable use">
          <p>
            You agree not to misuse the service. In particular, you must not:
          </p>
          <ul>
            <li>
              Paste schemas, names, or sample data that describe or facilitate
              illegal activity, fraud, harassment, or harm.
            </li>
            <li>
              Attempt to execute SQL against systems you do not own or lack
              permission to test. {copy.productName} parses pasted SQL as text
              only.
            </li>
            <li>
              Probe, scrape, or overload the API beyond published limits or
              attempt to bypass authentication, rate limits, or quotas.
            </li>
            <li>
              Reverse engineer or resell the service except where allowed by
              applicable law.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="Your content">
          <p>
            You retain ownership of schemas and data you paste. You grant us a
            limited license to store, parse, and process that content solely to
            provide generation, previews, exports, and history features for your
            account.
          </p>
          <p>
            You are responsible for ensuring you have the right to upload schema
            text and that it does not violate third-party rights or law.
          </p>
        </LegalSection>

        <LegalSection title="Service availability">
          <p>
            {copy.productName} is provided on a best-effort basis. We may change
            features, limits, or pricing tiers without notice. Free and trial
            tiers are subject to daily caps (currently up to{" "}
            {quotaTiers.free.runsPerDay} runs per Bangladesh day on the free
            tier) and other limits shown in the product.
          </p>
          <p>
            We do not guarantee uninterrupted access, error-free generation, or
            fitness for a particular production workload.
          </p>
        </LegalSection>

        <LegalSection title="Limitation of liability">
          <p>
            To the fullest extent permitted by law, {copy.productName} and its
            operators are not liable for indirect, incidental, special,
            consequential, or punitive damages, or for loss of profits, data, or
            goodwill arising from your use of the service.
          </p>
          <p>
            Our total liability for any claim related to the service is limited
            to the amount you paid us for the service in the twelve months
            before the claim, or zero if you use a free tier.
          </p>
        </LegalSection>

        <LegalSection title="Governing law">
          <p>
            These Terms are governed by the laws of Bangladesh, without regard
            to conflict-of-law rules. Courts in Bangladesh have exclusive
            jurisdiction over disputes arising from these Terms or your use of
            the service, except where mandatory consumer protection law in your
            country requires otherwise.
          </p>
        </LegalSection>

        <LegalSection title="Contact">
          <p>
            Questions about these Terms:{" "}
            <a href={`mailto:${contact}`}>{contact}</a>.
          </p>
        </LegalSection>
      </LegalDocument>
    </LegalShell>
  );
}
