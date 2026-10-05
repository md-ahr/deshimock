import { expect, it } from "vitest";
import { redact } from "./redact";

it("replaces secret values and CREATE TABLE text", () => {
  const line = redact(
    "key=server-gemini sql=CREATE TABLE employees (id int);",
    ["server-gemini"],
  );
  expect(line).not.toContain("server-gemini");
  expect(line).not.toContain("CREATE TABLE");
  expect(line).toContain("[redacted]");
});
