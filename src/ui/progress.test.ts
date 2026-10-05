import { expect, it } from "vitest";
import { progressLabel } from "./progress";

it("names reading and then the real table", () => {
  expect(progressLabel({ kind: "reading" })).toBe("Reading schema");
  expect(progressLabel({ kind: "table", table: "departments" })).toBe(
    "Generating departments",
  );
});
