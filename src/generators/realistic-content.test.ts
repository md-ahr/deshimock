import { describe, expect, it } from "vitest";

import {
  generateRealisticEmail,
  generateRealisticText,
  generateRealisticUrl,
  isDummyPlaceholder,
} from "./realistic-content";

const SEED = 42;

describe("isDummyPlaceholder", () => {
  it.each([
    "Lorem ipsum dolor",
    "user12@example.com",
    "https://example.com/page/1",
    "test@example.com",
  ])("flags dummy value %s", (value) => {
    expect(isDummyPlaceholder(value)).toBe(true);
  });

  it.each([
    "fatema.akter@gmail.com",
    "https://www.bkash.com/pay/1001",
    "Ajker meeting e Gulshan office e 10:30 AM.",
  ])("allows realistic value %s", (value) => {
    expect(isDummyPlaceholder(value)).toBe(false);
  });
});

describe("realistic generators", () => {
  it("emails avoid example.com", () => {
    for (let i = 0; i < 80; i++) {
      const email = generateRealisticEmail(i, SEED);
      expect(email).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
      expect(isDummyPlaceholder(email)).toBe(false);
    }
  });

  it("urls avoid example.com", () => {
    for (let i = 0; i < 80; i++) {
      const url = generateRealisticUrl(i, SEED);
      expect(url).toMatch(/^https:\/\//);
      expect(isDummyPlaceholder(url)).toBe(false);
    }
  });

  it("text avoids lorem", () => {
    for (let i = 0; i < 80; i++) {
      const text = generateRealisticText(i, SEED);
      expect(text.length).toBeGreaterThan(10);
      expect(isDummyPlaceholder(text)).toBe(false);
    }
  });
});
