import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { copy } from "@/src/config/copy";

it("defines placeholders for form fields", () => {
  expect(copy.placeholderName).toBe("Fatema Akter");
  expect(copy.placeholderEmail).toBe("you@example.com");
  expect(copy.placeholderPassword).toBe("At least 6 characters");
  expect(copy.placeholderConfirmPassword).toBe("Same password again");
  expect(copy.placeholderSchemaName).toBe("payroll_employees");
  expect(copy.placeholderSchema).toContain("CREATE TABLE");
  expect(copy.placeholderRows).toBe("20");
  expect(copy.placeholderDeleteEmail).toBe("you@example.com");
  expect(copy.placeholderDeletePhrase).toBe("DELETE");
});

it("wires placeholders into product forms", () => {
  const auth = readFileSync("components/auth-form.tsx", "utf8");
  expect(auth).toContain("placeholder={copy.placeholderName}");
  expect(auth).toContain("placeholder={copy.placeholderEmail}");
  expect(auth).toContain("placeholder={copy.placeholderPassword}");
  expect(auth).toContain("placeholder={copy.placeholderConfirmPassword}");

  const settings = readFileSync("components/settings-form.tsx", "utf8");
  expect(settings).toContain("placeholder={copy.placeholderName}");
  expect(settings).toContain("placeholder={copy.placeholderPassword}");
  expect(settings).toContain("placeholder={copy.placeholderConfirmPassword}");
  expect(settings).toContain("copy.placeholderDeletePhrase");
  expect(settings).toContain("copy.placeholderDeleteEmail");

  const schema = readFileSync("components/schema-form.tsx", "utf8");
  expect(schema).toContain("placeholder={copy.placeholderSchemaName}");
  expect(schema).toContain("placeholder={copy.placeholderSchema}");
  expect(schema).toContain("placeholder={copy.placeholderRows}");
});
