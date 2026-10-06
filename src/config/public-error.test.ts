import { expect, it } from "vitest";
import { copy } from "./copy";
import { publicErrorMessage } from "./public-error";

it("returns a sentence and hides the thrown message", () => {
  expect(publicErrorMessage("config")).toBe(copy.configFailure);
  expect(publicErrorMessage("run")).toBe(copy.runFailure);
  expect(publicErrorMessage("page")).toBe(copy.pageFailure);
  expect(publicErrorMessage("page")).not.toContain("schema");
  expect(publicErrorMessage("run")).not.toContain("GEMINI");
  expect(publicErrorMessage("run")).not.toContain("stack");
});
