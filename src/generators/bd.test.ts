import { describe, expect, it } from "vitest";
import { DISTRICTS } from "../locale/districts";
import { isBdAddress, isBdMobile, isNid, isWesternName } from "../locale/bd";
import { BD_COMPANIES, BD_DIVISIONS, BD_THANAS } from "./bd-data";
import { INSTITUTION_NAMES } from "./domain-data";
import {
  generateBdAddress,
  generateBdCompany,
  generateBdDistrict,
  generateBdDivision,
  generateBdEmail,
  generateBdMobile,
  generateBdMobileIntl,
  generateBdName,
  generateBdNameBn,
  generateBdNid,
  generateBdPostcode,
  generateBdThana,
} from "./bd";

const SEED = 42;

function expectDeterministic(
  fn: (index: number, seed: number) => string,
  index = 0,
): void {
  expect(fn(index, SEED)).toBe(fn(index, SEED));
}

describe("BD generators", () => {
  describe("generateBdName", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdName);
    });

    it("is not a Western name", () => {
      for (let i = 0; i < 100; i++) {
        expect(isWesternName(generateBdName(i, SEED))).toBe(false);
      }
    });
  });

  describe("generateBdNameBn", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdNameBn);
    });

    it("uses Bengali script", () => {
      for (let i = 0; i < 50; i++) {
        const name = generateBdNameBn(i, SEED);
        expect(/[\u0980-\u09FF]/.test(name)).toBe(true);
        expect(isWesternName(name)).toBe(false);
      }
    });
  });

  describe("generateBdMobile", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdMobile);
    });

    it("passes BD mobile validation", () => {
      for (let i = 0; i < 100; i++) {
        expect(isBdMobile(generateBdMobile(i, SEED))).toBe(true);
      }
    });
  });

  describe("generateBdMobileIntl", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdMobileIntl);
    });

    it("passes BD mobile validation", () => {
      for (let i = 0; i < 100; i++) {
        expect(isBdMobile(generateBdMobileIntl(i, SEED))).toBe(true);
      }
    });
  });

  describe("generateBdNid", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdNid);
    });

    it("passes NID validation", () => {
      for (let i = 0; i < 100; i++) {
        const nid = generateBdNid(i, SEED);
        expect(isNid(nid)).toBe(true);
      }
    });
  });

  describe("generateBdDistrict", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdDistrict);
    });

    it("returns an official district", () => {
      for (let i = 0; i < 64; i++) {
        expect(DISTRICTS).toContain(generateBdDistrict(i, SEED));
      }
    });
  });

  describe("generateBdDivision", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdDivision);
    });

    it("returns a division from the fixture list", () => {
      for (let i = 0; i < 20; i++) {
        expect(BD_DIVISIONS).toContain(generateBdDivision(i, SEED));
      }
    });
  });

  describe("generateBdThana", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdThana);
    });

    it("returns a known thana", () => {
      for (let i = 0; i < 20; i++) {
        expect(BD_THANAS).toContain(generateBdThana(i, SEED));
      }
    });
  });

  describe("generateBdAddress", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdAddress);
    });

    it("passes BD address validation", () => {
      for (let i = 0; i < 100; i++) {
        expect(isBdAddress(generateBdAddress(i, SEED))).toBe(true);
      }
    });
  });

  describe("generateBdPostcode", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdPostcode);
    });

    it("returns a four-digit postcode", () => {
      for (let i = 0; i < 100; i++) {
        expect(generateBdPostcode(i, SEED)).toMatch(/^\d{4}$/);
      }
    });
  });

  describe("generateBdEmail", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdEmail);
    });

    it("returns a valid email shape", () => {
      for (let i = 0; i < 50; i++) {
        expect(generateBdEmail(i, SEED)).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
        expect(generateBdEmail(i, SEED)).not.toMatch(/example\.com/);
      }
    });
  });

  describe("generateBdCompany", () => {
    it("is deterministic", () => {
      expectDeterministic(generateBdCompany);
    });

    it("returns a BD organization name", () => {
      const orgs = [...BD_COMPANIES, ...INSTITUTION_NAMES];
      for (let i = 0; i < 40; i++) {
        expect(orgs).toContain(generateBdCompany(i, SEED));
      }
    });
  });
});
