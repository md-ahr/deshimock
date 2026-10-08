import { expect, it } from "vitest";
import { copy } from "../config/copy";
import {
  authFieldError,
  resetCooldownSeconds,
  signUpCredentials,
} from "./auth-state";

it("turns the reset wait into a countdown", () => {
  expect(
    resetCooldownSeconds(
      "For security purposes, you can only request this after 33 seconds.",
    ),
  ).toBe(33);
  expect(resetCooldownSeconds("Invalid email")).toBeNull();
  expect(copy.resetCooldown(33)).toBe("Try again in 33 seconds.");
  expect(copy.resetCooldown(1)).toBe("Try again in 1 second.");
});

it("requires a name when signing up and sends that name with the account", () => {
  expect(
    authFieldError({
      mode: "sign-up",
      email: "a@example.com",
      password: "secret",
      name: "  ",
    }),
  ).toMatchObject({
    email: null,
    password: null,
    name: "Enter your name.",
  });
  expect(
    signUpCredentials({
      email: " a@example.com ",
      password: "secret",
      name: " Fatema Akter ",
      emailRedirectTo:
        "https://deshimock.example/auth/confirm?next=%2Fgenerate",
    }),
  ).toEqual({
    email: "a@example.com",
    password: "secret",
    options: {
      data: { name: "Fatema Akter" },
      emailRedirectTo:
        "https://deshimock.example/auth/confirm?next=%2Fgenerate",
    },
  });
});

it("requires an email and a password", () => {
  expect(authFieldError({ email: "  ", password: "" })).toEqual({
    email: copy.emailRequired,
    password: copy.passwordRequired,
    name: null,
  });
  expect(
    authFieldError({ email: "a@example.com", password: "secret" }),
  ).toEqual({
    email: null,
    password: null,
    name: null,
  });
});

it("requires at least six characters when a password is entered", () => {
  expect(
    authFieldError({
      mode: "sign-up",
      email: "a@example.com",
      password: "123",
      name: "Fatema",
    }),
  ).toMatchObject({ password: copy.passwordTooShort });
  expect(
    authFieldError({
      mode: "sign-in",
      email: "a@example.com",
      password: "123",
    }),
  ).toMatchObject({ password: copy.passwordTooShort });
});
