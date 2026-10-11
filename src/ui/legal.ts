import type { Metadata } from "next";

import { copy } from "../config/copy";

export type LegalPageKind = "privacy" | "terms";

export function legalPageMetadata(kind: LegalPageKind): Metadata {
  const title =
    kind === "privacy" ? copy.legalPrivacyTitle : copy.legalTermsTitle;
  const description =
    kind === "privacy"
      ? copy.legalPrivacyMetaDescription
      : copy.legalTermsMetaDescription;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: copy.productName,
      type: "website",
    },
  };
}
