import { LegalDocument, LegalSection } from "@/components/legal-document";
import { LegalShell } from "@/components/legal-shell";
import { copy } from "@/src/config/copy";

export function PrivacyContent() {
  const contact = copy.legalContactEmail;

  return (
    <LegalShell>
      <LegalDocument title="Privacy Policy">
        <LegalSection title="Overview">
          <p>
            {copy.productName} helps you generate Bangladesh mock data from SQL
            or Prisma schemas you paste. This policy describes what we collect,
            how long we keep it, and who we share it with.
          </p>
        </LegalSection>

        <LegalSection title="Data we collect">
          <ul>
            <li>
              <strong className="text-foreground font-semibold">
                Account:
              </strong>{" "}
              email address and name when you sign up or update your profile.
            </li>
            <li>
              <strong className="text-foreground font-semibold">
                Schemas:
              </strong>{" "}
              SQL or Prisma text you paste, saved under your account when you
              generate mock data. We parse this text only. We never execute it
              against a database.
            </li>
            <li>
              <strong className="text-foreground font-semibold">
                Generation history:
              </strong>{" "}
              schema names, row counts, and generated outputs needed to show
              previews and let you re-download past runs.
            </li>
            <li>
              <strong className="text-foreground font-semibold">Usage:</strong>{" "}
              basic request metadata such as IP address and timestamps for rate
              limits and abuse prevention.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="How we store and retain data">
          <p>
            Account data, saved schemas, and generation history are stored in
            Supabase Postgres in regions operated by Supabase. Generation
            history and related saved runs are removed automatically after 7
            days, as described on the History page ({copy.historyRetention}).
          </p>
          <p>
            You can delete individual saved runs from History. You can delete
            your account from Settings, which removes associated profile data
            subject to our backup retention windows.
          </p>
        </LegalSection>

        <LegalSection title="Third parties">
          <p>
            We do not sell your personal data. We use service providers who
            process data on our behalf:
          </p>
          <ul>
            <li>
              <strong className="text-foreground font-semibold">
                Supabase
              </strong>{" "}
              for authentication and database hosting.
            </li>
            <li>
              <strong className="text-foreground font-semibold">
                Google Gemini
              </strong>{" "}
              to classify column semantics from schema structure (column names,
              types, and constraints). We send compact schema metadata, not
              generated row text, and we do not use your pasted schemas to train
              public models beyond what Google&apos;s API terms allow for the
              product tier in use.
            </li>
            <li>
              <strong className="text-foreground font-semibold">
                Cloudflare
              </strong>{" "}
              for hosting and edge security when you use the production site.
            </li>
          </ul>
        </LegalSection>

        <LegalSection title="Your choices">
          <p>
            You may use {copy.productName} without signing in for limited
            trials, but saved schemas and history require an account. Contact us
            to request access, correction, or deletion of personal data tied to
            your account.
          </p>
          <p>
            Email <a href={`mailto:${contact}`}>{contact}</a> with the address
            you used to sign up.
          </p>
        </LegalSection>

        <LegalSection title="Changes">
          <p>
            We may update this policy as the product changes. Material updates
            will be posted on this page with a revised effective date.
          </p>
        </LegalSection>
      </LegalDocument>
    </LegalShell>
  );
}
