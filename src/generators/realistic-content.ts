import { BD_NAMES, BD_SURNAMES } from "./bd-data";
import { BLOG_TITLES, CONTENT_STATUSES, TAG_LABELS } from "./generic-data";
import { seededChoice } from "./seeded";

const EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "proton.me",
] as const;

const URL_HOSTS = [
  "bkash.com",
  "grameenphone.com",
  "daraz.com.bd",
  "chaldal.com",
  "pathao.com",
  "sslcommerz.com",
  "bracbank.com",
  "dutchbanglabank.com",
  "bdjobs.com",
  "prothomalo.com",
] as const;

/** Short realistic copy for notes, labels, and generic text columns. */
export const REALISTIC_TEXT_SNIPPETS = [
  "Ajker meeting e Gulshan office e 10:30 AM.",
  "Chattogram shipment port theke Friday delivery.",
  "bKash payment ref check kore invoice attach korun.",
  "Uttara branch theke stock transfer complete.",
  "Client follow-up: Motijheel account renewal pending.",
  "Sylhet field visit report upload kora hoyeche.",
  "Khulna warehouse inventory reconcile korte hobe.",
  "Rajshahi distributor er PO approve hoyeche.",
  "Metro rail er kache new kiosk location finalized.",
  "Ramadan schedule onujayi shift update kora hoyeche.",
  "VAT challan submission er deadline next Tuesday.",
  "Employee onboarding docs HR e submit kora hoyeche.",
  "Dhanmondi showroom er display unit replace lagbe.",
  "Courier tracking number customer ke SMS kora hoyeche.",
  "Quarterly audit file finance team e share kora hoyeche.",
] as const;

/** Order / payment / ERP workflow (not editorial content). */
export const STATUS_VALUES = [
  "Pending",
  "Processing",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Returned",
  "Refunded",
  "Active",
  "Inactive",
  "Approved",
  "Rejected",
] as const;

const CODE_PREFIXES = ["SKU", "PRD", "INV", "ORD", "REF", "ITM"] as const;

const DUMMY_PATTERNS: RegExp[] = [
  /\blorem\b/i,
  /\bipsum\b/i,
  /\bdolor\b/i,
  /example\.com/i,
  /^user\d+@/i,
  /^test@/i,
  /^admin@/i,
  /^https?:\/\/example\./i,
];

export function isDummyPlaceholder(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) {
    return false;
  }
  return DUMMY_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function emailLocalPart(index: number, seed: number): string {
  const name = seededChoice(BD_NAMES, index, seed).toLowerCase();
  const surname = seededChoice(BD_SURNAMES, index + 1, seed).toLowerCase();
  return `${name}.${surname}`.replace(/[^a-z0-9.]/g, "");
}

export function generateRealisticEmail(index: number, seed: number): string {
  const local = emailLocalPart(index, seed);
  const domain = seededChoice(EMAIL_DOMAINS, index + 1, seed);
  return `${local}@${domain}`;
}

export function generateRealisticUrl(index: number, seed: number): string {
  const host = seededChoice(URL_HOSTS, index, seed);
  const slug = ["products", "services", "about", "careers", "contact", "blog"][
    (index + seed) % 6
  ];
  const id = 1000 + ((index + seed) % 90_000);
  return `https://www.${host}/${slug}/${id}`;
}

export function generateRealisticText(index: number, seed: number): string {
  return seededChoice(REALISTIC_TEXT_SNIPPETS, index, seed);
}

export function generateRealisticStatus(index: number, seed: number): string {
  return seededChoice(STATUS_VALUES, index, seed);
}

export function generateRealisticCode(index: number, seed: number): string {
  const prefix = seededChoice(CODE_PREFIXES, index, seed);
  const num = String(100_000 + ((index + seed) % 900_000));
  return `${prefix}-${num}`;
}

export function generateContentStatus(index: number, seed: number): string {
  return seededChoice(CONTENT_STATUSES, index, seed);
}

export function generateBlogTitle(index: number, seed: number): string {
  return seededChoice(BLOG_TITLES, index, seed);
}

export function generateTagLabel(index: number, seed: number): string {
  return seededChoice(TAG_LABELS, index, seed);
}

export function generateUsername(index: number, seed: number): string {
  const local = emailLocalPart(index, seed).replace(/\./g, "_");
  const suffix = ((index + seed) % 900) + 100;
  return `${local}${suffix}`;
}

export function generateSlug(index: number, seed: number): string {
  const title = generateBlogTitle(index, seed);
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug.slice(0, 72);
}
