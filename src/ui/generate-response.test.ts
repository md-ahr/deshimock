import { expect, it } from "vitest";

import { copy } from "../config/copy";
import { generateFailureMessage } from "./generate-response";

it("maps HTTP status to user-facing generate errors", () => {
  expect(generateFailureMessage(429)).toBe(copy.rateLimited);
  expect(generateFailureMessage(429, copy.oneRun)).toBe(copy.oneRun);
  expect(generateFailureMessage(401)).toBe(copy.guestSignInRequired);
  expect(generateFailureMessage(502, "Custom")).toBe("Custom");
  expect(generateFailureMessage(502)).toBe(copy.runFailure);
});
