import { expect, it } from "vitest";
import { routes } from "../config/routes";
import {
  authSuccessRedirect,
  shouldSignOutAfterAuthSuccess,
} from "./auth-success-redirect";

it("sends new accounts to login and existing sessions to the workbench", () => {
  expect(authSuccessRedirect("sign-up")).toBe(routes.login);
  expect(authSuccessRedirect("sign-in")).toBe(routes.workbench);
  expect(shouldSignOutAfterAuthSuccess("sign-up")).toBe(true);
  expect(shouldSignOutAfterAuthSuccess("sign-in")).toBe(false);
});
