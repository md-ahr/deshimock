import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("renders a wordmark with a mark and a matching favicon", () => {
  const mark = readFileSync("components/brand-mark.tsx", "utf8");
  expect(mark).toContain("copy.productName");
  expect(mark).toContain('from "next/image"');
  expect(mark).toContain("/brand/deshimock-logo.webp");
  expect(mark).not.toContain("<img");
  expect(mark).not.toContain("<svg");
  expect(mark).not.toContain("text-primary");
  expect(readFileSync("public/brand/deshimock-logo.webp")).toBeDefined();

  const header = readFileSync("components/app-header.tsx", "utf8");
  expect(header).toContain("BrandMark");

  const shell = readFileSync("components/public-shell.tsx", "utf8");
  expect(shell).toContain("BrandMark");

  const icon = readFileSync("app/icon.svg", "utf8");
  expect(icon).toContain('viewBox="0 0 32 32"');
  expect(icon).toContain("#0a0a0a");
  expect(icon).toContain("#38d097");
  expect(icon).toContain("#058d67");
  expect(icon).toContain(" A ");
  expect(icon).toContain("L 15.55");
  expect(icon).not.toContain("fill-rule");
  expect(icon).not.toContain("C4.86");
});
