import type { Semantic } from "../semantics/types";

import * as bd from "./bd";
import * as currency from "./currency";
import * as generic from "./generic";
import type { Generator } from "./types";

export const generators: Record<Semantic, Generator> = {
  "bd.name": bd.generateBdName,
  "bd.name_bn": bd.generateBdNameBn,
  "bd.mobile": bd.generateBdMobile,
  "bd.mobile_intl": bd.generateBdMobileIntl,
  "bd.nid": bd.generateBdNid,
  "bd.district": bd.generateBdDistrict,
  "bd.division": bd.generateBdDivision,
  "bd.thana": bd.generateBdThana,
  "bd.address": bd.generateBdAddress,
  "bd.postcode": bd.generateBdPostcode,
  "bd.email": bd.generateBdEmail,
  "bd.company": bd.generateBdCompany,

  "bdt.amount": currency.generateBdtAmount,
  "bdt.salary": currency.generateBdtSalary,

  "generic.text": generic.generateGenericText,
  "generic.int": generic.generateGenericInt,
  "generic.float": generic.generateGenericFloat,
  "generic.bool": generic.generateGenericBool,
  "generic.uuid": generic.generateGenericUuid,
  "generic.timestamp": generic.generateGenericTimestamp,
  "generic.date": generic.generateGenericDate,
  "generic.email": generic.generateGenericEmail,
  "generic.url": generic.generateGenericUrl,

  "fk.reference": () => {
    throw new Error("FK handled by relations/keys.ts");
  },
  "pk.auto": () => {
    throw new Error("PK handled by relations/keys.ts");
  },
};

export function getGenerator(semantic: Semantic): Generator {
  const gen = generators[semantic];
  if (!gen) {
    throw new Error(`No generator for semantic: ${semantic}`);
  }
  return gen;
}
