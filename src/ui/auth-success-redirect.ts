import { routes } from "../config/routes";

export type AuthSuccessMode = "sign-in" | "sign-up";

export function authSuccessRedirect(mode: AuthSuccessMode): string {
  return mode === "sign-up" ? routes.login : routes.workbench;
}

export function shouldSignOutAfterAuthSuccess(mode: AuthSuccessMode): boolean {
  return mode === "sign-up";
}
