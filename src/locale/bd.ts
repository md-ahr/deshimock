import { DISTRICTS } from "./districts";

export { DISTRICTS };

type Cell = string | number | boolean | null;

const mobilePattern = /^(?:\+8801|01)[789]\d{8}$/;
const nidPattern = /^(?:\d{10}|\d{13}|\d{17})$/;

export function isBdMobile(value: string): boolean {
  return mobilePattern.test(value);
}

export function isNid(value: string): boolean {
  return nidPattern.test(value);
}

function isDistrict(value: string): boolean {
  return DISTRICTS.some((district) => district === value);
}

export function repairRow(
  column: string,
  value: Cell,
  nullable: boolean,
): Cell {
  if (value === null) {
    if (nullable) {
      return null;
    }
    return column.toLowerCase().includes("name") ? "Fatema Akter" : "Dhaka";
  }

  if (typeof value !== "string") {
    return value;
  }

  const name = column.toLowerCase();
  if (name.includes("phone") || name.includes("mobile")) {
    return isBdMobile(value) ? value : "01712345678";
  }
  if (name.includes("nid")) {
    return isNid(value) ? value : "1234567890";
  }
  if (name.includes("district")) {
    return isDistrict(value) ? value : "Dhaka";
  }

  return value;
}
