import { describe, expect, it } from "vitest";
import {
  generateGenericBool,
  generateGenericDate,
  generateGenericEmail,
  generateGenericFloat,
  generateGenericInt,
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

    it("returns space-separated words", () => {
      const text = generateGenericText(0, SEED);
      expect(text.split(" ").length).toBeGreaterThanOrEqual(3);
      expect(text).toMatch(/^[A-Za-z]+( [A-Za-z]+)+$/);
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

    it("returns example.com emails", () => {
      for (let i = 0; i < 50; i++) {
        expect(generateGenericEmail(i, SEED)).toMatch(/^user\d+@example\.com$/);
      }
    });
  });

  describe("generateGenericUrl", () => {
    it("is deterministic", () => {
      expectDeterministic(generateGenericUrl);
    });

    it("returns example.com URLs", () => {
      for (let i = 0; i < 50; i++) {
        expect(generateGenericUrl(i, SEED)).toMatch(
          /^https:\/\/example\.com\/page\/\d+$/,
        );
      }
    });
  });
});
