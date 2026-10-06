import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

import { contrastRatio } from "../config/contrast";
import { lightTokens } from "../config/tokens";

import {
  appearanceClass,
  deleteAccountConfirmed,
  deleteAccountDialog,
  nextAppearance,
  parseAppearance,
  passwordChangeError,
  profileNameError,
  settingsSections,
  THEME_COOKIE,
  themeBootstrapScript,
  themeToggleLabel,
} from "./settings";

it("lists the settings sections in order", () => {
  expect(settingsSections()).toEqual([
    { id: "profile", title: "Edit profile" },
    { id: "password", title: "Reset password" },
    { id: "appearance", title: "Preference" },
    { id: "delete", title: "Delete account" },
  ]);
});

it("requires a name, the current password, and a matching confirmation", () => {
  expect(profileNameError("  ")).toBe("Enter your name.");
  expect(profileNameError(" Ahr ")).toBeNull();
  expect(
    passwordChangeError({
      current: "",
      password: "secret",
      confirm: "secret",
    }),
  ).toEqual({
    current: "Enter your current password.",
    password: null,
    confirm: null,
  });
  expect(
    passwordChangeError({
      current: "old",
      password: "short",
      confirm: "other",
    }),
  ).toEqual({
    current: null,
    password: "Use at least 6 characters.",
    confirm: "Enter the same password in both fields.",
  });
  expect(
    deleteAccountConfirmed({
      email: "Ahr@Example.com",
      typed: "ahr@example.com",
    }),
  ).toBe(true);
  expect(
    deleteAccountConfirmed({ email: "ahr@example.com", typed: "nope" }),
  ).toBe(false);
  expect(deleteAccountConfirmed({ email: null, typed: "DELETE" })).toBe(true);
  expect(deleteAccountConfirmed({ email: null, typed: "delete" })).toBe(false);
});

it("confirms account delete in a dialog, not window.confirm", () => {
  expect(deleteAccountDialog()).toEqual({
    title: "Delete this account?",
    description:
      "This removes your account, saved schemas, and history. This cannot be undone.",
    cancel: "Cancel",
    confirm: "Delete account",
  });

  const form = readFileSync("components/settings-form.tsx", "utf8");
  expect(form).toContain("AlertDialog");
  expect(form).toContain("deleteAccountDialog");
  expect(form).not.toContain("window.confirm");
});

it("flips the header theme between dark and light", () => {
  expect(nextAppearance("dark")).toBe("light");
  expect(nextAppearance("light")).toBe("dark");
  expect(themeToggleLabel("dark")).toBe("Switch to light mode");
  expect(themeToggleLabel("light")).toBe("Switch to dark mode");
});

it("defaults appearance to dark and drops the dark class for light", () => {
  expect(parseAppearance(undefined)).toBe("dark");
  expect(parseAppearance("light")).toBe("light");
  expect(parseAppearance("nope")).toBe("dark");
  expect(appearanceClass("dark")).toBe("dark");
  expect(appearanceClass("light")).toBe("");
});

it("emits a pre-paint script that reads the theme cookie", () => {
  const script = themeBootstrapScript();
  expect(script).toContain(THEME_COOKIE);
  expect(script).toContain('classList.toggle("dark"');
  expect(script).toContain("colorScheme");
  expect(script).toContain('"light"');
});

it("keeps light mode text readable", () => {
  expect(
    contrastRatio(lightTokens.foreground, lightTokens.background),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrastRatio(lightTokens.mutedForeground, lightTokens.card),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrastRatio(lightTokens.primaryForeground, lightTokens.primary),
  ).toBeGreaterThanOrEqual(4.5);
  expect(
    contrastRatio(lightTokens.input, lightTokens.card),
  ).toBeGreaterThanOrEqual(3);
});
