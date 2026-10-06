import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { authFieldIcon } from "@/src/ui/auth-field";

it("picks a leading icon for each auth field", () => {
  expect(authFieldIcon("name")).toBe("user");
  expect(authFieldIcon("email")).toBe("mail");
  expect(authFieldIcon("password")).toBe("lock");
  expect(authFieldIcon("confirm")).toBe("lock-keyhole");
});

it("renders those icons on auth and reset-password fields", () => {
  const iconInput = readFileSync("components/icon-input.tsx", "utf8");
  expect(iconInput).toContain("authFieldIcon");
  expect(iconInput).toContain("UserRoundIcon");
  expect(iconInput).toContain("MailIcon");
  expect(iconInput).toContain("LockIcon");
  expect(iconInput).toContain("LockKeyholeIcon");

  const password = readFileSync("components/password-input.tsx", "utf8");
  expect(password).toContain("FieldLeadingIcon");

  const auth = readFileSync("components/auth-form.tsx", "utf8");
  expect(auth).toContain('kind="name"');
  expect(auth).toContain('kind="email"');
  expect(auth).toContain('kind="password"');
  expect(auth).toContain('kind="confirm"');
});
