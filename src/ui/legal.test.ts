import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { copy } from "../config/copy";
import { routes } from "../config/routes";
import { legalPageMetadata } from "./legal";
import { marketingCopyright } from "./marketing";

it("exposes public legal routes, pages, and metadata", () => {
  expect(routes.privacy).toBe("/privacy");
  expect(routes.terms).toBe("/terms");

  const privacyMeta = legalPageMetadata("privacy");
  expect(privacyMeta.title).toBe("Privacy Policy - DeshiMock");
  expect(privacyMeta.description).toBe(copy.legalPrivacyMetaDescription);
  expect(privacyMeta.openGraph?.title).toBe("Privacy Policy - DeshiMock");
  expect(privacyMeta.openGraph?.description).toBe(
    copy.legalPrivacyMetaDescription,
  );

  const termsMeta = legalPageMetadata("terms");
  expect(termsMeta.title).toBe("Terms of Service - DeshiMock");
  expect(termsMeta.description).toBe(copy.legalTermsMetaDescription);

  const privacyPage = readFileSync("app/privacy/page.tsx", "utf8");
  const termsPage = readFileSync("app/terms/page.tsx", "utf8");
  expect(privacyPage).toContain("PrivacyContent");
  expect(privacyPage).not.toMatch(/<h1\b/);
  expect(termsPage).toContain("TermsContent");
  expect(termsPage).not.toMatch(/<h1\b/);

  const privacyContent = readFileSync("components/privacy-content.tsx", "utf8");
  const termsContent = readFileSync("components/terms-content.tsx", "utf8");
  expect(privacyContent).toContain("Supabase");
  expect(privacyContent).toContain("Gemini");
  expect(privacyContent).toContain("legalContactEmail");
  expect(termsContent).toContain("Bangladesh");
  expect(termsContent).toContain("liability");

  const footer = readFileSync("components/marketing-footer.tsx", "utf8");
  expect(footer).toContain('href="/privacy"');
  expect(footer).toContain('href="/terms"');
  expect(footer).toContain("marketingCopyright");
});

it("uses the current year in the marketing copyright", () => {
  expect(marketingCopyright(2026)).toBe("© 2026 DeshiMock");
  expect(marketingCopyright()).toMatch(/^© \d{4} DeshiMock$/);
});
