import {
  generateBlogTitle,
  generateContentStatus,
  generateRealisticCode,
  generateRealisticEmail,
  generateRealisticStatus,
  generateRealisticText,
  generateRealisticUrl,
  generateSlug,
  generateTagLabel,
  generateUsername,
} from "./realistic-content";
import { BD_OFFICE_LOCATIONS, DEPARTMENT_NAMES } from "./generic-data";
import { seededChoice } from "./seeded";

export function generateGenericText(index: number, seed: number): string {
  return generateRealisticText(index, seed);
}

export function generateGenericDepartment(index: number, seed: number): string {
  return seededChoice(DEPARTMENT_NAMES, index, seed);
}

export function generateGenericLocation(index: number, seed: number): string {
  return seededChoice(BD_OFFICE_LOCATIONS, index, seed);
}

export function generateGenericUsername(index: number, seed: number): string {
  return generateUsername(index, seed);
}

export function generateGenericTitle(index: number, seed: number): string {
  return generateBlogTitle(index, seed);
}

export function generateGenericSlug(index: number, seed: number): string {
  return generateSlug(index, seed);
}

export function generateGenericTag(index: number, seed: number): string {
  return generateTagLabel(index, seed);
}

export function generateGenericContentStatus(
  index: number,
  seed: number,
): string {
  return generateContentStatus(index, seed);
}

export function generateGenericStatus(index: number, seed: number): string {
  return generateRealisticStatus(index, seed);
}

export function generateGenericCode(index: number, seed: number): string {
  return generateRealisticCode(index, seed);
}

export function generateGenericInt(index: number, seed: number): number {
  return (index + seed) % 1_000_000;
}

export function generateGenericFloat(index: number, seed: number): number {
  return ((index + seed) % 100_000) / 100;
}

export function generateGenericBool(index: number, seed: number): boolean {
  return (index + seed) % 2 === 0;
}

export function generateGenericUuid(index: number, seed: number): string {
  const hex = (n: number) => n.toString(16).padStart(8, "0");
  return `${hex(index)}-${hex(seed).slice(0, 4)}-4${hex(seed).slice(4, 7)}-8${hex(index + seed).slice(0, 3)}-${hex(index * seed).slice(0, 12)}`;
}

const TIMESTAMP_OFFSET_HOURS = 10 * 365 * 24;

export function generateGenericTimestamp(index: number, seed: number): string {
  const base = new Date("2024-01-01T00:00:00.000Z");
  const combined = index + seed;
  const offsetHours =
    ((combined % TIMESTAMP_OFFSET_HOURS) + TIMESTAMP_OFFSET_HOURS) %
    TIMESTAMP_OFFSET_HOURS;
  base.setUTCHours(base.getUTCHours() + offsetHours);
  return base.toISOString();
}

export function generateGenericDate(index: number, seed: number): string {
  const ts = generateGenericTimestamp(index, seed);
  return ts.split("T")[0]!;
}

export function generateGenericEmail(index: number, seed: number): string {
  return generateRealisticEmail(index, seed);
}

export function generateGenericUrl(index: number, seed: number): string {
  return generateRealisticUrl(index, seed);
}
