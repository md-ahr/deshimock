import { expect, it } from "vitest";

import { isModelTimeoutError } from "./timeout-error";

it("recognizes abort timeout errors from fetch", () => {
  expect(
    isModelTimeoutError(
      new DOMException("The operation was aborted", "TimeoutError"),
    ),
  ).toBe(true);
  expect(
    isModelTimeoutError(new Error("The operation was aborted due to timeout")),
  ).toBe(true);
  expect(isModelTimeoutError(new Error("model request failed"))).toBe(false);
});
