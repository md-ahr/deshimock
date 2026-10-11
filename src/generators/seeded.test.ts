import { describe, expect, it } from "vitest";
import { createSeededFaker, seededChoice, seededNumber } from "./seeded";

describe("createSeededFaker", () => {
  it("produces the same faker output for the same seed", () => {
    const a = createSeededFaker(42);
    const b = createSeededFaker(42);
    expect(a.faker.location.city()).toBe(b.faker.location.city());
    expect(a.faker.location.city()).toBe(b.faker.location.city());
  });

  it("uses bn_BD location data", () => {
    const sf = createSeededFaker(1);
    expect(/[\u0980-\u09FF]/.test(sf.faker.location.city())).toBe(true);
  });

  it("produces different output for different seeds", () => {
    const a = createSeededFaker(42);
    const b = createSeededFaker(99);
    expect(a.faker.location.city()).not.toBe(b.faker.location.city());
  });

  it("advances sequence when next() is called", () => {
    const sf = createSeededFaker(7);
    const first = sf.faker.location.city();
    sf.next();
    const second = sf.faker.location.city();
    expect(second).not.toBe(first);
    expect(sf.index).toBe(1);
  });

  it("reproduces row sequence after next()", () => {
    const a = createSeededFaker(100);
    a.next();
    a.next();
    const valueAtRow2 = a.faker.location.city();

    const b = createSeededFaker(100);
    b.next();
    b.next();
    expect(b.faker.location.city()).toBe(valueAtRow2);
  });
});

describe("seededChoice", () => {
  const items = ["a", "b", "c", "d"] as const;

  it("is deterministic for index and seed", () => {
    expect(seededChoice(items, 0, 42)).toBe(seededChoice(items, 0, 42));
    expect(seededChoice(items, 3, 7)).toBe(seededChoice(items, 3, 7));
  });

  it("varies with index and seed", () => {
    const at0 = seededChoice(items, 0, 42);
    const at1 = seededChoice(items, 1, 42);
    const otherSeed = seededChoice(items, 0, 99);
    expect(at0).toBe(items[(0 + 42) % items.length]);
    expect(at1).not.toBe(at0);
    expect(otherSeed).not.toBe(at0);
  });

  it("covers all items over a range of indices", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 40; i++) {
      seen.add(seededChoice(items, i, 0));
    }
    expect(seen.size).toBe(items.length);
  });
});

describe("seededNumber", () => {
  it("is deterministic and stays within bounds", () => {
    for (let i = 0; i < 50; i++) {
      const n = seededNumber(1, 20, i, 42);
      expect(n).toBe(seededNumber(1, 20, i, 42));
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(20);
    }
  });

  it("matches modulo formula", () => {
    expect(seededNumber(10, 10, 5, 3)).toBe(10 + ((5 + 3) % 1));
  });
});
