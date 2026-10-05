import { copy } from "../config/copy";

export function authFieldError(input: { email: string; password: string }): {
  email: string | null;
  password: string | null;
} {
  return {
    email: input.email.trim() === "" ? copy.emailRequired : null,
    password: input.password.trim() === "" ? copy.passwordRequired : null,
  };
}
