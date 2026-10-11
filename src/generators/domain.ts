import {
  ACCOUNT_STATUSES,
  APPOINTMENT_STATUSES,
  BRAND_NAMES,
  CATEGORY_NAMES,
  COURSE_NAMES,
  ENROLLMENT_STATUSES,
  JOB_DESIGNATIONS,
  LOAN_STATUSES,
  MEDICATION_NAMES,
  NEWS_HEADLINES,
  PARAGRAPH_SNIPPETS,
  PAYMENT_METHODS,
  PRODUCT_NAMES,
  PROJECT_NAMES,
  PROPERTY_TITLES,
  SERVICE_NAMES,
} from "./domain-data";
import { seededChoice } from "./seeded";

const VEHICLE_METROS = [
  "DHAKA METRO",
  "CTG METRO",
  "SYL METRO",
  "RAJ METRO",
] as const;

export function generateProductName(index: number, seed: number): string {
  return seededChoice(PRODUCT_NAMES, index, seed);
}

export function generateCategoryName(index: number, seed: number): string {
  return seededChoice(CATEGORY_NAMES, index, seed);
}

export function generateBrandName(index: number, seed: number): string {
  return seededChoice(BRAND_NAMES, index, seed);
}

export function generateDesignation(index: number, seed: number): string {
  return seededChoice(JOB_DESIGNATIONS, index, seed);
}

export function generateNewsTitle(index: number, seed: number): string {
  return seededChoice(NEWS_HEADLINES, index, seed);
}

export function generatePaymentMethod(index: number, seed: number): string {
  return seededChoice(PAYMENT_METHODS, index, seed);
}

export function generateParagraph(index: number, seed: number): string {
  return seededChoice(PARAGRAPH_SNIPPETS, index, seed);
}

export function generateArticleBody(index: number, seed: number): string {
  const first = generateParagraph(index, seed);
  const second = generateParagraph(index + 3, seed + 11);
  return `${first} ${second}`;
}

export function generateQuantity(index: number, seed: number): number {
  return 1 + ((index + seed) % 999);
}

export function generateBdCountry(): string {
  return "Bangladesh";
}

export function generateBdCurrency(): string {
  return "BDT";
}

export function generateCourseName(index: number, seed: number): string {
  return seededChoice(COURSE_NAMES, index, seed);
}

export function generatePropertyTitle(index: number, seed: number): string {
  return seededChoice(PROPERTY_TITLES, index, seed);
}

export function generateProjectName(index: number, seed: number): string {
  return seededChoice(PROJECT_NAMES, index, seed);
}

export function generateServiceName(index: number, seed: number): string {
  return seededChoice(SERVICE_NAMES, index, seed);
}

export function generateMedicationName(index: number, seed: number): string {
  return seededChoice(MEDICATION_NAMES, index, seed);
}

export function generateVehicleReg(index: number, seed: number): string {
  const metro = seededChoice(VEHICLE_METROS, index, seed);
  const series = String.fromCharCode(65 + ((index + seed) % 26));
  const mid = ((index + seed) % 90) + 10;
  const tail = ((index * 17 + seed) % 9000) + 1000;
  return `${metro} ${series}${series}-${mid}-${tail}`;
}

export function generateAppointmentStatus(index: number, seed: number): string {
  return seededChoice(APPOINTMENT_STATUSES, index, seed);
}

export function generateEnrollmentStatus(index: number, seed: number): string {
  return seededChoice(ENROLLMENT_STATUSES, index, seed);
}

export function generateAccountStatus(index: number, seed: number): string {
  return seededChoice(ACCOUNT_STATUSES, index, seed);
}

export function generateLoanStatus(index: number, seed: number): string {
  return seededChoice(LOAN_STATUSES, index, seed);
}
