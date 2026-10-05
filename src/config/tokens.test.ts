import { expect, it } from "vitest";
import { contrastRatio } from "./contrast";
import { tokens } from "./tokens";

it("meets the screen-exit contrast pairs", () => {
  expect(
    contrastRatio(tokens.foreground, tokens.background),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrastRatio(tokens.mutedForeground, tokens.card),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrastRatio(tokens.primaryForeground, tokens.primary),
  ).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(tokens.input, tokens.card)).toBeGreaterThanOrEqual(3);
});
