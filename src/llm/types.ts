/** Closed semantic set for column classification (see `.cursor/rules/llm.mdc`). */
export const SEMANTICS = [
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
  "bdt.amount",
  "bdt.salary",
  "generic.text",
  "generic.int",
  "generic.bool",
  "generic.uuid",
  "generic.timestamp",
  "fk.reference",
  "pk.auto",
] as const;

export type Semantic = (typeof SEMANTICS)[number];

/** Column name → semantic mapping returned by classification (task 06). */
export type ClassificationMappings = Record<string, Semantic>;

export class LlmResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "LlmResponseError";
  }
}

export { isModelTimeoutError } from "./timeout-error";
