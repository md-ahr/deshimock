import { expect, it } from "vitest";
import {
  DISTRICTS,
  isBdAddress,
  isBdMobile,
  isNid,
  isWesternName,
  repairColumn,
  repairRow,
} from "./bd";

it("accepts local mobiles and rejects a US number", () => {
  expect(isBdMobile("01712345678")).toBe(true);
  expect(isBdMobile("01812345678")).toBe(true);
  expect(isBdMobile("01912345678")).toBe(true);
  expect(isBdMobile("+8801812345678")).toBe(true);
  expect(isBdMobile("+1 202 555 0147")).toBe(false);
  expect(isBdMobile("01612345678")).toBe(false);
  expect(isNid("1234567890")).toBe(true);
  expect(isNid("12345")).toBe(false);
  expect(DISTRICTS).toHaveLength(64);
  expect(DISTRICTS).toContain("Sylhet");
  expect(repairRow("district", "Springfield", false)).toBe("Dhaka");
  expect(repairRow("mobile", "+1 202 555 0147", false)).toBe("01712345678");
  expect(repairRow("notes", null, true)).toBeNull();
  expect(repairRow("name", null, false)).toBe("Fatema Akter");
});

it("rejects Western names and US-style addresses", () => {
  expect(isWesternName("John Smith")).toBe(true);
  expect(isWesternName("Fatema Akter")).toBe(false);
  expect(isWesternName("Mohammad Abdullah Al Faruque Chowdhury")).toBe(false);
  expect(isBdAddress("House 12, Road 4, Dhanmondi, Dhaka")).toBe(true);
  expect(isBdAddress("742 Evergreen Terrace, Springfield")).toBe(false);
  const repairedName = repairRow("full_name", "Emily Johnson", false);
  expect(repairedName).not.toBe("Emily Johnson");
  expect(isWesternName(String(repairedName))).toBe(false);
  expect(repairRow("home_address", "742 Evergreen Terrace", false)).toBe(
    "House 12, Road 4, Dhanmondi, Dhaka",
  );
});

it("keeps numeric BDT and strips dollar strings on money columns", () => {
  expect(repairRow("salary", 45000, false, "int")).toBe(45000);
  expect(repairRow("salary", "$500", false, "int")).toBe(45000);
  expect(repairRow("amount", "USD 99", false, "numeric")).toBe(45000);
  expect(repairRow("unit_price", "€12", false, "numeric")).toBe(45000);
});

it("repairs country, city, postcode, currency, and contact fields", () => {
  expect(repairRow("country", "United States", false)).toBe("Bangladesh");
  expect(repairRow("country_code", "US", false)).toBe("BD");
  expect(repairRow("city", "New York", false)).toBe("Dhaka");
  expect(repairRow("postcode", "90210", false)).toBe("1205");
  expect(repairRow("currency", "USD", false)).toBe("BDT");
  expect(repairRow("nationality", "American", false)).toBe("Bangladeshi");
  expect(repairRow("email", "john.smith@acme.com", false)).toBe(
    "fatema.akter@gmail.com",
  );
  expect(repairRow("telephone", "+1 202 555 0147", false)).toBe("01712345678");
  expect(repairRow("division", "California", false)).toBe("Dhaka");
  expect(repairRow("thana", "Manhattan", false)).toBe("Dhanmondi");
  expect(repairRow("company_name", "Acme Corporation", false)).toBe(
    "Dhaka Trade House Ltd",
  );
});

it("repairs Western text in notes and person name parts", () => {
  expect(repairRow("first_name", "Emily", false)).not.toBe("Emily");
  expect(repairRow("last_name", "Johnson", false)).not.toBe("Johnson");
  expect(repairRow("notes", "742 Evergreen Terrace, Springfield", false)).toBe(
    "House 12, Road 4, Dhanmondi, Dhaka",
  );
  expect(repairRow("name_bn", "John Smith", false)).toBe("ফাতেমা আক্তার");
});

it("does not treat payment_method as a money column", () => {
  expect(repairRow("payment_method", "bKash", false)).toBe("bKash");
});

it("replaces dummy lorem and example.com strings", () => {
  expect(repairRow("notes", "Lorem ipsum dolor sit amet", false)).not.toMatch(
    /lorem/i,
  );
  expect(repairRow("email", "user99@example.com", false)).not.toMatch(
    /example\.com/,
  );
  expect(repairRow("department_name", "Lorem ipsum", false)).not.toMatch(
    /lorem/i,
  );
  expect(repairRow("website", "https://example.com/page/1", false)).not.toMatch(
    /example\.com/,
  );
});

it("skips locale repair on primary keys and foreign keys", () => {
  const pk = {
    name: "id",
    dataType: "int" as const,
    nullable: false,
    primaryKey: true,
    references: null,
  };
  const fk = {
    name: "employee_id",
    dataType: "int" as const,
    nullable: false,
    primaryKey: false,
    references: { table: "employees", column: "id" },
  };
  expect(repairColumn(pk, 42)).toBe(42);
  expect(repairColumn(fk, 999)).toBe(999);
});
