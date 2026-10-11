import { describe, expect, it } from "vitest";
import { generateBdtAmount, generateBdtSalary } from "./currency";

const SEED = 42;

const SALARY_TIERS = [
  20_000, 35_000, 50_000, 75_000, 100_000, 150_000, 200_000,
];

function expectDeterministic(
  fn: (index: number, seed: number) => number,
  index = 0,
): void {
  expect(fn(index, SEED)).toBe(fn(index, SEED));
}

describe("BDT currency generators", () => {
  describe("generateBdtAmount", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdtAmount);
    });

    it("returns amounts between 100 and 100_000", () => {
      for (let i = 0; i < 100; i++) {
        const amount = generateBdtAmount(i, SEED);
        expect(amount).toBeGreaterThanOrEqual(100);
        expect(amount).toBeLessThanOrEqual(100_000);
        expect(amount % 100).toBe(0);
      }
    });
  });

  describe("generateBdtSalary", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdtSalary);
    });

    it("returns a tier from the salary ladder", () => {
      for (let i = 0; i < 50; i++) {
        expect(SALARY_TIERS).toContain(generateBdtSalary(i, SEED));
      }
    });
  });
});
