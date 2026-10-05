import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { authFieldError } from "./auth-state";

it("requires an email and a password", () => {
  expect(authFieldError({ email: "  ", password: "" })).toEqual({
    email: copy.emailRequired,
    password: copy.passwordRequired,
  });
  expect(
    authFieldError({ email: "a@example.com", password: "secret" }),
  ).toEqual({
    email: null,
    password: null,
  });
});
