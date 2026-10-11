import type { ColumnIr } from "../schema/ir";
import {
  BD_OFFICE_LOCATIONS,
  DEPARTMENT_NAMES,
} from "../generators/generic-data";
import {
  generateRealisticEmail,
  generateRealisticText,
  generateRealisticUrl,
  isDummyPlaceholder,
} from "../generators/realistic-content";
import { seededChoice } from "../generators/seeded";
import { BD_COMPANIES, DIVISIONS, THANAS, WESTERN_CITIES } from "./bd-fixtures";
import { DISTRICTS } from "./districts";

export { DISTRICTS };

type Cell = string | number | boolean | null;

const mobilePattern = /^(?:\+8801|01)[789]\d{8}$/;
const nidPattern = /^(?:\d{10}|\d{13}|\d{17})$/;
const westernAddressPattern =
  /\b(street|st\.|avenue|ave\.|boulevard|blvd|lane|ln\.|drive|dr\.|springfield|california|texas|manhattan|brooklyn|evergreen terrace)\b/i;
const bdAddressPattern =
  /\b(house|road|rd\.|dhanmondi|thana|upazila|mohakhali|gulshan|banani|mirpur|uttara)\b/i;
const westernCompanyPattern =
  /\b(acme|corporation|corp\.|inc\.|llc|gmbh|ltd\.?\s*usa)\b/i;
const foreignCurrencyPattern = /\$|usd|eur|gbp|£|€/i;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneLikePattern = /^[\d+\-().\s]{7,}$/;

const DEFAULT_ADDRESS = "House 12, Road 4, Dhanmondi, Dhaka";
const DEFAULT_BDT = 45000;
const DEFAULT_EMAIL = "fatema.akter@gmail.com";
const NAME_BN = "ফাতেমা আক্তার";

const BD_NAMES = [
  "Fatema Akter",
  "Mohammad Abdullah Al Faruque Chowdhury",
  "Rahim Uddin",
  "Nasrin Sultana",
  "Karim Hassan",
  "Ayesha Begum",
  "Tanvir Ahmed",
  "Sabina Yasmin",
] as const;

const WESTERN_GIVEN = new Set(
  [
    "john",
    "jane",
    "james",
    "mary",
    "robert",
    "michael",
    "william",
    "david",
    "richard",
    "emily",
    "emma",
    "olivia",
    "sophia",
    "jacob",
    "ethan",
    "noah",
    "liam",
    "charlotte",
    "amelia",
  ].map((name) => name.toLowerCase()),
);

const WESTERN_FAMILY = new Set(
  [
    "smith",
    "johnson",
    "williams",
    "brown",
    "jones",
    "garcia",
    "miller",
    "davis",
    "rodriguez",
    "wilson",
    "martinez",
    "anderson",
    "taylor",
    "thomas",
    "moore",
    "jackson",
    "martin",
    "lee",
    "thompson",
    "white",
    "harris",
    "clark",
    "lewis",
    "robinson",
    "walker",
    "young",
    "allen",
    "king",
    "wright",
    "scott",
    "green",
    "baker",
    "adams",
    "nelson",
    "hill",
    "campbell",
  ].map((name) => name.toLowerCase()),
);

const WESTERN_COUNTRIES = new Set(
  [
    "usa",
    "us",
    "united states",
    "america",
    "uk",
    "united kingdom",
    "canada",
    "australia",
    "india",
    "pakistan",
  ].map((value) => value.toLowerCase()),
);

export function isBdMobile(value: string): boolean {
  return mobilePattern.test(value);
}

export function isNid(value: string): boolean {
  return nidPattern.test(value);
}

export function isWesternName(value: string): boolean {
  const parts = value
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  if (parts.length === 0) {
    return true;
  }

  const first = parts[0].toLowerCase();
  const last = parts[parts.length - 1].toLowerCase();
  if (parts.length === 1) {
    return WESTERN_GIVEN.has(first) || WESTERN_FAMILY.has(first);
  }
  if (WESTERN_GIVEN.has(first)) {
    return true;
  }
  if (WESTERN_FAMILY.has(last)) {
    return true;
  }

  return false;
}

export function isBdAddress(value: string): boolean {
  if (westernAddressPattern.test(value)) {
    return false;
  }
  if (bdAddressPattern.test(value)) {
    return true;
  }
  return DISTRICTS.some((district) => value.includes(district));
}

function isDistrict(value: string): boolean {
  return DISTRICTS.some((district) => district === value);
}

function isDivision(value: string): boolean {
  return DIVISIONS.some((division) => division === value);
}

function isThana(value: string): boolean {
  return THANAS.some((thana) => thana === value);
}

function isBdPostcode(value: string): boolean {
  return /^\d{4}$/.test(value);
}

function isTechnicalColumn(column: string): boolean {
  return /(?:^|_)(id|uuid|code|ref|token|hash|slug|url|sku|status|type|key)(?:$|_)/.test(
    column,
  );
}

function isEntityNameColumn(column: string): boolean {
  return /(?:^|_)(department|dept|product|company|brand|category|job|role|team|project|store|shop|vendor|schema|table|column|field|menu|course|subject|chapter|unit|module|branch|office|location|city|country|tag|item|sku|organization|supplier|warehouse)(?:_|$)/.test(
    column,
  );
}

function isForeignKeyColumn(column: string): boolean {
  const lower = column.toLowerCase();
  return lower.endsWith("_id") && lower !== "id";
}

function isDepartmentColumn(column: string): boolean {
  return (
    /(?:^|_)(department|dept)(?:_|$)/.test(column) && column !== "department_id"
  );
}

function isLocationColumn(column: string): boolean {
  return /(?:^|_)(location|office_?location|work_?location|workplace|site)(?:$|_)/.test(
    column,
  );
}

function isUrlColumn(column: string): boolean {
  return /(?:^|_)(url|website|link|homepage)(?:$|_)/.test(column);
}

function isPersonNameColumn(column: string): boolean {
  if (isTechnicalColumn(column) || isEntityNameColumn(column)) {
    return false;
  }
  return (
    /(?:^|_)(name|first_name|last_name|full_name|contact_person|guardian|father|mother|spouse)(?:$|_)/.test(
      column,
    ) ||
    (column.endsWith("_name") && !isEntityNameColumn(column))
  );
}

function isBanglaColumn(column: string): boolean {
  return /(?:^|_)(bn|bengali|bangla)(?:$|_)/.test(column);
}

function isAddressColumn(column: string): boolean {
  return /(?:^|_)(address|addr)(?:$|_)/.test(column);
}

function isNotesColumn(column: string): boolean {
  return /(?:^|_)(notes|note|remark|comment|description|desc)(?:$|_)/.test(
    column,
  );
}

function isMoneyColumn(column: string): boolean {
  if (
    /(?:^|_)(payment_?method|pay_?method|account_?no|account_?number)(?:$|_)/.test(
      column,
    )
  ) {
    return false;
  }
  return /(?:^|_)(salary|amount|price|fee|cost|total|bdt|taka|wage|payment|payroll|unit_price)(?:$|_)/.test(
    column,
  );
}

function isPhoneColumn(column: string): boolean {
  return /(?:^|_)(phone|mobile|tel|telephone)(?:$|_)/.test(column);
}

function isEmailColumn(column: string): boolean {
  return /(?:^|_)(email|e_mail)(?:$|_)/.test(column);
}

function isCountryColumn(column: string): boolean {
  return /(?:^|_)(country|nation)(?:$|_)/.test(column);
}

function isCountryCodeColumn(column: string): boolean {
  return column.includes("country") && column.includes("code");
}

function isCityColumn(column: string): boolean {
  return (
    /(?:^|_)(city|town)(?:$|_)/.test(column) && !column.includes("country")
  );
}

function isPostcodeColumn(column: string): boolean {
  return /(?:^|_)(postcode|postal|zip)(?:$|_)/.test(column);
}

function isCurrencyColumn(column: string): boolean {
  return /(?:^|_)(currency|curr)(?:$|_)/.test(column);
}

function isNationalityColumn(column: string): boolean {
  return /(?:^|_)(nationality|citizen)(?:$|_)/.test(column);
}

function isDivisionColumn(column: string): boolean {
  return /(?:^|_)(division)(?:$|_)/.test(column);
}

function isThanaColumn(column: string): boolean {
  return /(?:^|_)(thana|upazila)(?:$|_)/.test(column);
}

function isCompanyColumn(column: string): boolean {
  return /(?:^|_)(company|organization|org|business|employer|vendor|shop|store)(?:$|_)/.test(
    column,
  );
}

function isContactColumn(column: string): boolean {
  return /(?:^|_)(contact)(?:$|_)/.test(column);
}

function shouldRepairLocale(column: ColumnIr): boolean {
  if (column.primaryKey || column.references) {
    return false;
  }
  if (column.dataType === "bool" || column.dataType === "uuid") {
    return false;
  }
  return true;
}

function pickBdName(seed: string): string {
  let index = 0;
  for (let i = 0; i < seed.length; i += 1) {
    index = (index + seed.charCodeAt(i)) % BD_NAMES.length;
  }
  return BD_NAMES[index];
}

function repairMoney(value: Cell): Cell {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? value : DEFAULT_BDT;
  }

  if (typeof value === "string") {
    if (foreignCurrencyPattern.test(value)) {
      return DEFAULT_BDT;
    }
    const parsed = Number(value.replace(/,/g, ""));
    if (Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
    return DEFAULT_BDT;
  }

  return DEFAULT_BDT;
}

function repairCountry(value: string): string {
  const lower = value.trim().toLowerCase();
  if (lower === "bd" || lower === "bangladesh") {
    return value.trim() === "BD" ? "BD" : "Bangladesh";
  }
  if (WESTERN_COUNTRIES.has(lower)) {
    return "Bangladesh";
  }
  return "Bangladesh";
}

function repairCountryCode(value: string): string {
  const lower = value.trim().toLowerCase();
  if (lower === "bd") {
    return "BD";
  }
  return "BD";
}

function repairCity(value: string): string {
  const lower = value.trim().toLowerCase();
  if (WESTERN_CITIES.has(lower)) {
    return "Dhaka";
  }
  if (isDistrict(value)) {
    return value;
  }
  return "Dhaka";
}

function repairEmail(value: string): string {
  if (!emailPattern.test(value) || isDummyPlaceholder(value)) {
    return DEFAULT_EMAIL;
  }
  const local = value.split("@")[0]?.toLowerCase() ?? "";
  if (WESTERN_GIVEN.has(local) || WESTERN_FAMILY.has(local)) {
    return DEFAULT_EMAIL;
  }
  if (/^(john|jane|admin|test|user)\./.test(local)) {
    return DEFAULT_EMAIL;
  }
  return value;
}

function stableSeed(column: string, value: string): number {
  let hash = 0;
  const input = `${column}:${value}`;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash + input.charCodeAt(i) * (i + 1)) % 1_000_000;
  }
  return hash;
}

function repairDummyString(column: string, value: string): string {
  const index = stableSeed(column, value);
  const seed = stableSeed(value, column);
  const col = column.toLowerCase();

  if (isEmailColumn(col)) {
    return generateRealisticEmail(index, seed);
  }
  if (isUrlColumn(col)) {
    return generateRealisticUrl(index, seed);
  }
  if (isDepartmentColumn(col)) {
    return seededChoice(DEPARTMENT_NAMES, index, seed);
  }
  if (isLocationColumn(col)) {
    return seededChoice(BD_OFFICE_LOCATIONS, index, seed);
  }
  if (isNotesColumn(col) || isAddressColumn(col)) {
    return generateRealisticText(index, seed);
  }
  return generateRealisticText(index, seed);
}

function repairNationality(value: string): string {
  const lower = value.trim().toLowerCase();
  if (lower === "bangladeshi" || lower === "bangladesh") {
    return "Bangladeshi";
  }
  return "Bangladeshi";
}

function repairCompany(value: string): string {
  if (westernCompanyPattern.test(value) || isWesternName(value)) {
    return BD_COMPANIES[0];
  }
  return value;
}

function repairWesternText(value: string): string {
  if (westernAddressPattern.test(value)) {
    return DEFAULT_ADDRESS;
  }
  if (isWesternName(value)) {
    return pickBdName(value);
  }
  const lower = value.trim().toLowerCase();
  if (WESTERN_CITIES.has(lower)) {
    return "Dhaka";
  }
  return value;
}

function requiredFallback(
  column: string,
  dataType: ColumnIr["dataType"],
): Cell {
  if (isForeignKeyColumn(column)) {
    return dataType === "int" ? 1 : "1";
  }
  if (isPersonNameColumn(column)) {
    return "Fatema Akter";
  }
  if (isBanglaColumn(column)) {
    return NAME_BN;
  }
  if (isAddressColumn(column) || isNotesColumn(column)) {
    return DEFAULT_ADDRESS;
  }
  if (isMoneyColumn(column)) {
    return DEFAULT_BDT;
  }
  if (isPhoneColumn(column) || isContactColumn(column)) {
    return "01712345678";
  }
  if (isEmailColumn(column)) {
    return DEFAULT_EMAIL;
  }
  if (isCountryCodeColumn(column)) {
    return "BD";
  }
  if (isCountryColumn(column) || isNationalityColumn(column)) {
    return "Bangladesh";
  }
  if (isCityColumn(column) || column.includes("district")) {
    return "Dhaka";
  }
  if (isDivisionColumn(column)) {
    return "Dhaka";
  }
  if (isThanaColumn(column)) {
    return "Dhanmondi";
  }
  if (isPostcodeColumn(column)) {
    return "1205";
  }
  if (isCurrencyColumn(column)) {
    return "BDT";
  }
  if (isCompanyColumn(column)) {
    return BD_COMPANIES[0];
  }
  return "Dhaka";
}

export function repairColumn(column: ColumnIr, value: Cell): Cell {
  if (!shouldRepairLocale(column)) {
    return value;
  }

  const col = column.name.toLowerCase();

  if (value === null) {
    if (column.nullable) {
      return null;
    }
    return requiredFallback(col, column.dataType);
  }

  if (isMoneyColumn(col)) {
    return repairMoney(value);
  }

  if (typeof value !== "string") {
    return value;
  }

  if (isBanglaColumn(col)) {
    return isWesternName(value) || !/[\u0980-\u09FF]/.test(value)
      ? NAME_BN
      : value;
  }

  if (isPhoneColumn(col)) {
    return isBdMobile(value) ? value : "01712345678";
  }
  if (col.includes("nid")) {
    return isNid(value) ? value : "1234567890";
  }
  if (col.includes("district")) {
    return isDistrict(value) ? value : "Dhaka";
  }
  if (isDivisionColumn(col)) {
    return isDivision(value) ? value : "Dhaka";
  }
  if (isThanaColumn(col)) {
    return isThana(value) ? value : "Dhanmondi";
  }
  if (isCountryCodeColumn(col)) {
    return repairCountryCode(value);
  }
  if (isCountryColumn(col)) {
    return repairCountry(value);
  }
  if (isNationalityColumn(col)) {
    return repairNationality(value);
  }
  if (isCityColumn(col)) {
    return repairCity(value);
  }
  if (isPostcodeColumn(col)) {
    if (isBdPostcode(value)) {
      return value;
    }
    return "1205";
  }
  if (isCurrencyColumn(col)) {
    const upper = value.trim().toUpperCase();
    return upper === "BDT" ? "BDT" : "BDT";
  }
  if (isEmailColumn(col)) {
    return repairEmail(value);
  }
  if (isCompanyColumn(col)) {
    return repairCompany(value);
  }
  if (isPersonNameColumn(col) && isWesternName(value)) {
    return pickBdName(value);
  }
  if (isAddressColumn(col) && !isBdAddress(value)) {
    return DEFAULT_ADDRESS;
  }
  if (
    isNotesColumn(col) &&
    !isBdAddress(value) &&
    westernAddressPattern.test(value)
  ) {
    return DEFAULT_ADDRESS;
  }
  if (isContactColumn(col)) {
    if (emailPattern.test(value)) {
      return repairEmail(value);
    }
    if (phoneLikePattern.test(value)) {
      return isBdMobile(value.replace(/\s/g, ""))
        ? value.replace(/\s/g, "")
        : "01712345678";
    }
  }

  if (
    (isNotesColumn(col) || col.includes("title") || col.includes("label")) &&
    (isWesternName(value) || westernAddressPattern.test(value))
  ) {
    return repairWesternText(value);
  }

  if (isDummyPlaceholder(value)) {
    return repairDummyString(col, value);
  }

  return value;
}

export function repairRow(
  column: string,
  value: Cell,
  nullable: boolean,
  dataType?: ColumnIr["dataType"],
): Cell {
  return repairColumn(
    {
      name: column,
      dataType: dataType ?? "text",
      nullable,
      primaryKey: false,
      references: null,
    },
    value,
  );
}
