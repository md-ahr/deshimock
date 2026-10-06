import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { copy } from "@/src/config/copy";
import { passwordReveal } from "@/src/ui/password-field";

it("hides the value until the eye control reveals it", () => {
  expect(passwordReveal({ revealed: false })).toEqual({
    type: "password",
    label: copy.showPassword,
    icon: "eye",
  });
  expect(passwordReveal({ revealed: true })).toEqual({
    type: "text",
    label: copy.hidePassword,
    icon: "eye-off",
  });
});

it("puts an eye toggle on every password field", () => {
  const field = readFileSync("components/password-input.tsx", "utf8");
  expect(field).toContain("passwordReveal");
  expect(field).toContain("EyeIcon");
  expect(field).toContain("EyeOffIcon");
  expect(field).toContain("aria-label={view.label}");
  expect(field).not.toContain("translate-y");

  const auth = readFileSync("components/auth-form.tsx", "utf8");
  expect(auth).toContain("PasswordInput");
  expect(auth).not.toContain('type="password"');

  const settings = readFileSync("components/settings-form.tsx", "utf8");
  expect(settings).toContain("PasswordInput");
  expect(settings).not.toContain('type="password"');
});
