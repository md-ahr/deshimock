/** Closed semantic set for column classification (see `docs/tasks/04-semantic-types.md`). */
export const SEMANTICS = [
  // Bangladesh-specific
  "bd.name",
  "bd.name_bn",
  "bd.mobile",
  "bd.mobile_intl",
  "bd.nid",
  "bd.district",
  "bd.division",
  "bd.thana",
  "bd.address",
  "bd.postcode",
  "bd.email",
  "bd.company",
  // Currency
  "bdt.amount",
  "bdt.salary",
  // Generic types
  "generic.text",
  "generic.int",
  "generic.float",
  "generic.bool",
  "generic.uuid",
  "generic.timestamp",
  "generic.date",
  "generic.email",
  "generic.url",
  // Special
  "fk.reference",
  "pk.auto",
] as const;

export type Semantic = (typeof SEMANTICS)[number];
