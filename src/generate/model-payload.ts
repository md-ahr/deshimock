import { limits } from "../config/limits";
import type { Cell, ColumnIr, Row, TableIr } from "../schema/ir";

const SYSTEM_LOCALE = "BD";

function isPhoneColumn(name: string): boolean {
  return /(?:^|_)(mobile|phone|msisdn)(?:$|_)/i.test(name);
}

function isNidColumn(name: string): boolean {
  return /nid/i.test(name);
}

function isDistrictColumn(name: string): boolean {
  return /district/i.test(name);
}

function isMoneyColumn(name: string): boolean {
  return /(?:^|_)(salary|amount|price|total|fee|wage|pay)(?:$|_)/i.test(name);
}

function isEmailColumn(name: string): boolean {
  return /(?:^|_)(email|e_mail)(?:$|_)/i.test(name);
}

function isGivenFamilyNameColumn(name: string): boolean {
  return /(?:^|_)(first_name|last_name|full_name|given_name|family_name|surname|contact_person|guardian|father|mother|spouse)(?:$|_)/i.test(
    name,
  );
}

function isStatusColumn(name: string): boolean {
  return /(?:^|_)(status|state)(?:$|_)/i.test(name);
}

function isSecretColumn(name: string): boolean {
  return /(?:^|_)(password|passwd|pwd|hash|secret|token)(?:$|_)/i.test(name);
}

/** Large TEXT bodies are filled in code so one table call stays small and fast. */
function isLongFormTextColumn(name: string): boolean {
  return (
    /(?:^|_)(content|body|message|bio|about|details|markdown|html)(?:$|_)/i.test(
      name,
    ) || /(?:^|_)(notes|note|remark|description|desc)(?:$|_)/i.test(name)
  );
}

function isLocaleFilledLocally(column: ColumnIr): boolean {
  const name = column.name.toLowerCase();
  if (isPhoneColumn(name) || isNidColumn(name) || isDistrictColumn(name)) {
    return true;
  }
  if (
    isEmailColumn(name) ||
    isSecretColumn(name) ||
    isLongFormTextColumn(name) ||
    isGivenFamilyNameColumn(name) ||
    isStatusColumn(name)
  ) {
    return true;
  }
  if (
    column.dataType === "int" ||
    column.dataType === "numeric" ||
    isMoneyColumn(name)
  ) {
    return true;
  }
  return false;
}

export function modelPayloadColumns(table: TableIr): ColumnIr[] {
  return table.columns.filter((column) => {
    if (column.references) {
      return false;
    }
    if (column.primaryKey) {
      return column.dataType === "uuid";
    }
    if (column.dataType === "bool" || column.dataType === "timestamp") {
      return false;
    }
    if (isLocaleFilledLocally(column)) {
      return false;
    }
    return true;
  });
}

export function modelPayloadJson(table: TableIr, rows: number): string {
  const columns = modelPayloadColumns(table);
  return JSON.stringify({
    table: table.name,
    locale: SYSTEM_LOCALE,
    columns: columns.map((column) => ({
      name: column.name,
      dataType: column.dataType,
      nullable: column.nullable,
    })),
    rows,
  });
}

function bdMobile(rowIndex: number): string {
  const operators = ["7", "8", "9"] as const;
  const operator = operators[rowIndex % operators.length];
  const suffix = String(10_000_000 + rowIndex).slice(-8);
  return `01${operator}${suffix}`;
}

function nidForRow(rowIndex: number): string {
  return String(1_000_000_000 + rowIndex).slice(0, 10);
}

const DISTRICTS = [
  "Dhaka",
  "Chattogram",
  "Khulna",
  "Rajshahi",
  "Sylhet",
] as const;

const BD_FULL_NAMES = [
  "Fatema Akter",
  "Mohammad Abdullah",
  "Rahim Uddin",
  "Nasrin Sultana",
  "Karim Hassan",
  "Ayesha Begum",
  "Tanvir Ahmed",
  "Sabina Yasmin",
] as const;

const ORDER_STATUSES = [
  "Pending",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;

function bdNameParts(rowIndex: number): { first: string; last: string } {
  const full = BD_FULL_NAMES[rowIndex % BD_FULL_NAMES.length];
  const parts = full.split(/\s+/);
  if (parts.length === 1) {
    return { first: parts[0], last: "Akter" };
  }
  return { first: parts[0], last: parts.slice(1).join(" ") };
}

const LONG_FORM_SNIPPETS = [
  "Ajker post e Dhaka bajar er dam niye chhoto update.",
  "Metro rail schedule niye pach minute er read.",
  "Chattogram port theke import update, details pore.",
  "Sylhet tea garden visit er chhoto note.",
  "Khulna Sundarbans trip planer jonno quick tips.",
] as const;

function localColumnValue(column: ColumnIr, rowIndex: number): Cell {
  const name = column.name.toLowerCase();

  if (column.primaryKey && column.dataType === "uuid") {
    return `00000000-0000-4000-8000-${String(rowIndex).padStart(12, "0")}`;
  }
  if (column.dataType === "bool") {
    return rowIndex % 2 === 0;
  }
  if (column.dataType === "timestamp") {
    const day = (rowIndex % 28) + 1;
    return `2024-03-${String(day).padStart(2, "0")}T09:00:00Z`;
  }
  if (isPhoneColumn(name)) {
    return bdMobile(rowIndex);
  }
  if (isNidColumn(name)) {
    return nidForRow(rowIndex);
  }
  if (isDistrictColumn(name)) {
    return DISTRICTS[rowIndex % DISTRICTS.length];
  }
  if (isEmailColumn(name)) {
    const local = BD_FULL_NAMES[rowIndex % BD_FULL_NAMES.length]
      .toLowerCase()
      .replace(/\s+/g, ".");
    const domains = ["gmail.com", "yahoo.com", "outlook.com"] as const;
    return `${local}@${domains[rowIndex % domains.length]}`;
  }
  if (isGivenFamilyNameColumn(name)) {
    const parts = bdNameParts(rowIndex);
    if (
      name.includes("last") ||
      name.includes("family") ||
      name === "surname"
    ) {
      return parts.last;
    }
    if (name.includes("full")) {
      return `${parts.first} ${parts.last}`;
    }
    return parts.first;
  }
  if (isStatusColumn(name)) {
    return ORDER_STATUSES[rowIndex % ORDER_STATUSES.length];
  }
  if (isSecretColumn(name)) {
    const suffix = String(rowIndex).padStart(22, "0");
    return `$2y$10$mockdeshimock00000000${suffix}`;
  }
  if (isLongFormTextColumn(name)) {
    return LONG_FORM_SNIPPETS[rowIndex % LONG_FORM_SNIPPETS.length];
  }
  if (
    column.dataType === "int" ||
    column.dataType === "numeric" ||
    isMoneyColumn(name)
  ) {
    return 45_000 + rowIndex * 500;
  }
  return null;
}

export function mergeModelRow(
  table: TableIr,
  partial: Row,
  rowIndex: number,
): Row {
  const row: Row = {};
  for (const column of table.columns) {
    if (modelPayloadColumns(table).some((item) => item.name === column.name)) {
      const value = partial[column.name];
      if (value !== undefined) {
        row[column.name] = value;
      }
    } else {
      const local = localColumnValue(column, rowIndex);
      if (local !== null) {
        row[column.name] = local;
      }
    }
  }
  return row;
}

const TOKENS_PER_FIELD = 48;
const TOKENS_BASE = 256;

export function maxModelOutputTokens(
  rows: number,
  modelColumnCount: number,
): number {
  const clampedRows = Math.max(1, Math.min(rows, limits.maxRows));
  const fields = Math.max(1, modelColumnCount);
  const estimate = TOKENS_BASE + clampedRows * fields * TOKENS_PER_FIELD;
  return Math.min(limits.maxOutputTokens, Math.max(512, estimate));
}
