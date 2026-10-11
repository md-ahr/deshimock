import { DISTRICTS } from "../locale/districts";
import { INSTITUTION_NAMES } from "./domain-data";
import {
  BD_COMPANIES,
  BD_DIVISIONS,
  BD_NAMES,
  BD_NAMES_BN,
  BD_SURNAMES,
  BD_SURNAMES_BN,
  BD_THANAS,
} from "./bd-data";
import { generateRealisticEmail } from "./realistic-content";
import { seededChoice, seededNumber } from "./seeded";

const MOBILE_PREFIXES = ["017", "018", "019"] as const;
const NID_LENGTHS = [10, 13, 17] as const;

export { BD_COMPANIES, BD_DIVISIONS, BD_NAMES, BD_THANAS } from "./bd-data";

export function generateBdName(index: number, seed: number): string {
  const name = seededChoice(BD_NAMES, index, seed);
  const surname = seededChoice(BD_SURNAMES, index + 1, seed);
  return `${name} ${surname}`;
}

export function generateBdNameBn(index: number, seed: number): string {
  const name = seededChoice(BD_NAMES_BN, index, seed);
  const surname = seededChoice(BD_SURNAMES_BN, index + 1, seed);
  return `${name} ${surname}`;
}

export function generateBdMobile(index: number, seed: number): string {
  const prefix = seededChoice(MOBILE_PREFIXES, index, seed);
  const number = String(index + seed)
    .padStart(8, "0")
    .slice(-8);
  return prefix + number;
}

export function generateBdMobileIntl(index: number, seed: number): string {
  return `+880${generateBdMobile(index, seed).slice(1)}`;
}

export function generateBdNid(index: number, seed: number): string {
  const length = seededChoice(NID_LENGTHS, index, seed);
  return String(index + seed)
    .padStart(length, "0")
    .slice(-length);
}

export function generateBdDistrict(index: number, seed: number): string {
  return seededChoice(DISTRICTS, index, seed);
}

export function generateBdDivision(index: number, seed: number): string {
  return seededChoice(BD_DIVISIONS, index, seed);
}

export function generateBdThana(index: number, seed: number): string {
  return seededChoice(BD_THANAS, index, seed);
}

export function generateBdAddress(index: number, seed: number): string {
  const house = (index % 100) + 1;
  const road = seededNumber(1, 20, index, seed);
  const thana = generateBdThana(index, seed);
  const district = generateBdDistrict(index, seed);
  return `House ${house}, Road ${road}, ${thana}, ${district}`;
}

export function generateBdPostcode(index: number, seed: number): string {
  return String(1000 + ((index + seed) % 9000));
}

export function generateBdEmail(index: number, seed: number): string {
  return generateRealisticEmail(index, seed);
}

const ORGANIZATION_NAMES = [...BD_COMPANIES, ...INSTITUTION_NAMES] as const;

export function generateBdCompany(index: number, seed: number): string {
  return seededChoice(ORGANIZATION_NAMES, index, seed);
}
