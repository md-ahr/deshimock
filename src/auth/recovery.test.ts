import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { recoveryAction, recoveryRedirect } from "./recovery";
import { authFieldError, resetPasswordError } from "../ui/auth-state";

it("accepts a recovery token and requires a matching new password", () => {
  expect(
    recoveryAction({ tokenHash: "abc", type: "recovery", code: null }),
  ).toEqual({ type: "verify", tokenHash: "abc" });
  expect(
    recoveryAction({ tokenHash: null, type: null, code: "code-1" }),
  ).toEqual({ type: "exchange", code: "code-1" });
  expect(
    recoveryAction({ tokenHash: "abc", type: "signup", code: null }),
  ).toEqual({ type: "invalid" });
  expect(recoveryRedirect("http://localhost:3000")).toBe(
    "http://localhost:3000/auth/confirm?next=%2Freset-password",
  );
  expect(resetPasswordError({ password: "secret", confirm: "other" })).toEqual({
    password: null,
    confirm: copy.passwordMismatch,
  });
  expect(resetPasswordError({ password: "secret", confirm: "secret" })).toEqual(
    {
      password: null,
      confirm: null,
    },
  );
  expect(resetPasswordError({ password: "short", confirm: "short" })).toEqual({
    password: copy.passwordTooShort,
    confirm: null,
  });
  expect(resetPasswordError({ password: "  ", confirm: "" })).toEqual({
    password: copy.passwordRequired,
    confirm: copy.confirmPasswordRequired,
  });
  expect(
    authFieldError({
      mode: "forgot-password",
      email: "a@example.com",
      password: "",
    }),
  ).toEqual({
    email: null,
    password: null,
    name: null,
  });
});
