const BDT_SALARY_TIERS = [
  20_000, 35_000, 50_000, 75_000, 100_000, 150_000, 200_000,
] as const;

export function generateBdtAmount(index: number, seed: number): number {
  return ((index + seed) % 1000) * 100 + 100;
}

export function generateBdtSalary(index: number, seed: number): number {
  return BDT_SALARY_TIERS[(index + seed) % BDT_SALARY_TIERS.length];
}
