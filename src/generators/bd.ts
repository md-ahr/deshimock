import { DISTRICTS } from "../locale/districts";
import {
  BD_COMPANIES,
  BD_DIVISIONS,
  BD_NAMES,
  BD_NAMES_BN,
  BD_SURNAMES,
  BD_SURNAMES_BN,
  BD_THANAS,
} from "./bd-data";

export { BD_COMPANIES, BD_DIVISIONS, BD_NAMES, BD_THANAS } from "./bd-data";

export function generateBdName(index: number, seed: number): string {
  const nameIdx = (index + seed) % BD_NAMES.length;
  const surnameIdx = (index + seed + 1) % BD_SURNAMES.length;
  return `${BD_NAMES[nameIdx]} ${BD_SURNAMES[surnameIdx]}`;
}

export function generateBdNameBn(index: number, seed: number): string {
  const nameIdx = (index + seed) % BD_NAMES_BN.length;
  const surnameIdx = (index + seed + 1) % BD_SURNAMES_BN.length;
  return `${BD_NAMES_BN[nameIdx]} ${BD_SURNAMES_BN[surnameIdx]}`;
}

export function generateBdMobile(index: number, seed: number): string {
  const prefix = ["017", "018", "019"][(index + seed) % 3];
  const number = String(index + seed)
    .padStart(8, "0")
    .slice(-8);
  return prefix + number;
}

export function generateBdMobileIntl(index: number, seed: number): string {
  return `+880${generateBdMobile(index, seed).slice(1)}`;
}

export function generateBdNid(index: number, seed: number): string {
  const lengths = [10, 13, 17];
  const length = lengths[(index + seed) % 3];
  return String(index + seed)
    .padStart(length, "0")
    .slice(-length);
}

export function generateBdDistrict(index: number, seed: number): string {
  return DISTRICTS[(index + seed) % DISTRICTS.length];
}

export function generateBdDivision(index: number, seed: number): string {
  return BD_DIVISIONS[(index + seed) % BD_DIVISIONS.length];
}

export function generateBdThana(index: number, seed: number): string {
  return BD_THANAS[(index + seed) % BD_THANAS.length];
}

export function generateBdAddress(index: number, seed: number): string {
  const house = (index % 100) + 1;
  const road = ((index + seed) % 20) + 1;
  const thana = generateBdThana(index, seed);
  const district = generateBdDistrict(index, seed);
  return `House ${house}, Road ${road}, ${thana}, ${district}`;
}

export function generateBdPostcode(index: number, seed: number): string {
  return String(1000 + ((index + seed) % 9000));
}

export function generateBdEmail(index: number, seed: number): string {
  const name = generateBdName(index, seed).toLowerCase().replace(/\s+/g, ".");
  return `${name}@example.com`;
}

export function generateBdCompany(index: number, seed: number): string {
  return BD_COMPANIES[(index + seed) % BD_COMPANIES.length];
}
