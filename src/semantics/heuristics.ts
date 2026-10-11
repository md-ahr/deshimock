import type { Semantic } from "./types";

const HEURISTICS: Array<[RegExp, Semantic]> = [
  [/^id$/i, "pk.auto"],

  [/(?:^|_)(full_?name|name|employee_?name)(?:$|_)/i, "bd.name"],
  [/(?:^|_)(mobile|phone|cell|contact)(?:$|_)/i, "bd.mobile"],
  [/(?:^|_)(nid|national_?id)(?:$|_)/i, "bd.nid"],
  [/(?:^|_)(district|zila)(?:$|_)/i, "bd.district"],
  [/(?:^|_)(division|bibhag)(?:$|_)/i, "bd.division"],
  [/(?:^|_)(thana|upazila)(?:$|_)/i, "bd.thana"],
  [/(?:^|_)(address|addr)(?:$|_)/i, "bd.address"],
  [/(?:^|_)(postcode|postal_?code|zip)(?:$|_)/i, "bd.postcode"],

  [/(?:^|_)(salary|wage|income)(?:$|_)/i, "bdt.salary"],
  [/(?:^|_)(amount|price|cost|total)(?:$|_)/i, "bdt.amount"],

  [/(?:^|_)(email|e_?mail)(?:$|_)/i, "generic.email"],
  [/(?:^|_)(url|website|link)(?:$|_)/i, "generic.url"],
  [/(?:^|_)(created_?at|updated_?at|timestamp)(?:$|_)/i, "generic.timestamp"],
  [/(?:^|_)(date|dob|birth_?date)(?:$|_)/i, "generic.date"],
  [/(?:^|_)(is_|has_|can_)/i, "generic.bool"],
  [/(?:^|_)(uuid|guid)(?:$|_)/i, "generic.uuid"],

  [/_id$/i, "fk.reference"],
];

export function classifyByHeuristic(column: string): Semantic | null {
  for (const [pattern, semantic] of HEURISTICS) {
    if (pattern.test(column)) return semantic;
  }
  return null;
}

export function classifyByType(dataType: string): Semantic | null {
  const t = dataType.toLowerCase();
  if (t.includes("int")) return "generic.int";
  if (t.includes("bool")) return "generic.bool";
  if (t.includes("uuid")) return "generic.uuid";
  if (t.includes("timestamp")) return "generic.timestamp";
  if (t.includes("date")) return "generic.date";
  if (
    t.includes("decimal") ||
    t.includes("numeric") ||
    t.includes("float") ||
    t.includes("double")
  ) {
    return "generic.float";
  }
  if (t.includes("text") || t.includes("varchar") || t.includes("character")) {
    return "generic.text";
  }
  return null;
}
