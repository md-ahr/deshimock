import { expect, it } from "vitest";
import { DISTRICTS, isBdMobile, isNid, repairRow } from "./bd";

it("accepts local mobiles and rejects a US number", () => {
  expect(isBdMobile("01712345678")).toBe(true);
  expect(isBdMobile("+8801812345678")).toBe(true);
  expect(isBdMobile("+1 202 555 0147")).toBe(false);
  expect(isNid("1234567890")).toBe(true);
  expect(isNid("12345")).toBe(false);
  expect(DISTRICTS).toHaveLength(64);
  expect(DISTRICTS).toContain("Sylhet");
  expect(repairRow("district", "Springfield", false)).toBe("Dhaka");
  expect(repairRow("notes", null, true)).toBeNull();
  expect(repairRow("name", null, false)).toBe("Fatema Akter");
});
