import { describe, expect, it } from "vitest";
import { DEPARTMENT_NAMES } from "./generic-data";
import {
  generateGenericBool,
  generateGenericDate,
  generateGenericDepartment,
  generateGenericEmail,
  generateGenericFloat,
  generateGenericInt,
  generateGenericLocation,
  generateGenericText,
  generateGenericTimestamp,
  generateGenericUrl,
  generateGenericUuid,
} from "./generic";

const SEED = 42;

const UUID_LIKE =
  /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-8[\da-f]{3}-[\da-f]{8,12}$/i;

function expectDeterministic<T>(
  fn: (index: number, seed: number) => T,
  index = 0,
): void {
  expect(fn(index, SEED)).toEqual(fn(index, SEED));
}

describe("generic generators", () => {
  describe("generateGenericText", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericText);
    });

    it("returns realistic sentence text, not lorem placeholders", () => {
      const text = generateGenericText(0, SEED);
      expect(text.length).toBeGreaterThan(0);
      expect(text.toLowerCase()).not.toContain("lorem ipsum");
    });
  });

  describe("generateGenericDepartment", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericDepartment);
    });

    it("returns known department names", () => {
      for (let i = 0; i < 50; i++) {
        expect(DEPARTMENT_NAMES).toContain(generateGenericDepartment(i, SEED));
      }
    });
  });

  describe("generateGenericLocation", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericLocation);
    });

    it("returns Bangladesh office-style locations", () => {
      for (let i = 0; i < 50; i++) {
        const loc = generateGenericLocation(i, SEED);
        expect(loc).toMatch(/, /);
        expect(loc.toLowerCase()).not.toContain("lorem");
      }
    });
  });

  describe("generateGenericInt", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericInt);
    });

    it("returns a non-negative integer below 1_000_000", () => {
      for (let i = 0; i < 50; i++) {
        const n = generateGenericInt(i, SEED);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThan(1_000_000);
        expect(Number.isInteger(n)).toBe(true);
      }
    });
  });

  describe("generateGenericFloat", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericFloat);
    });

    it("returns a finite number", () => {
      for (let i = 0; i < 50; i++) {
        const n = generateGenericFloat(i, SEED);
        expect(Number.isFinite(n)).toBe(true);
      }
    });
  });

  describe("generateGenericBool", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericBool);
    });

    it("returns a boolean", () => {
      expect(typeof generateGenericBool(0, SEED)).toBe("boolean");
    });
  });

  describe("generateGenericUuid", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericUuid);
    });

    it("returns a valid-looking UUID", () => {
      for (let i = 0; i < 50; i++) {
        expect(generateGenericUuid(i, SEED)).toMatch(UUID_LIKE);
      }
    });
  });

  describe("generateGenericTimestamp", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericTimestamp);
    });

    it("returns valid ISO timestamps", () => {
      for (let i = 0; i < 50; i++) {
        const ts = generateGenericTimestamp(i, SEED);
        expect(ts).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
        expect(new Date(ts).toISOString()).toBe(ts);
      }
    });

    it("handles run seeds from Date.now()", () => {
      const runSeed = 1_728_000_000_000;
      for (let i = 0; i < 20; i++) {
        const ts = generateGenericTimestamp(i, runSeed);
        expect(new Date(ts).toISOString()).toBe(ts);
      }
    });
  });

  describe("generateGenericDate", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericDate);
    });

    it("returns YYYY-MM-DD dates", () => {
      for (let i = 0; i < 50; i++) {
        expect(generateGenericDate(i, SEED)).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    });

    it("matches the date portion of the timestamp", () => {
      expect(generateGenericDate(3, SEED)).toBe(
        generateGenericTimestamp(3, SEED).split("T")[0],
      );
    });
  });

  describe("generateGenericEmail", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericEmail);
    });

    it("returns realistic emails without example.com", () => {
      for (let i = 0; i < 50; i++) {
        const email = generateGenericEmail(i, SEED);
        expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        expect(email).not.toMatch(/example\.com/);
      }
    });
  });

  describe("generateGenericUrl", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericUrl);
    });

    it("returns realistic https URLs", () => {
      for (let i = 0; i < 50; i++) {
        const url = generateGenericUrl(i, SEED);
        expect(url).toMatch(/^https:\/\//);
        expect(url).not.toMatch(/example\.com/);
      }
    });
  });
});
