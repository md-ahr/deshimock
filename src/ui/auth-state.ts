import { copy } from "../config/copy";

export function authFieldError(input: {
  email: string;
  password: string;
  name?: string;
  mode?: "sign-in" | "sign-up" | "forgot-password";
}): {
  email: string | null;
  password: string | null;
  name: string | null;
} {
  return {
    email: input.email.trim() === "" ? copy.emailRequired : null,
    password:
      input.mode === "forgot-password"
        ? null
        : input.password.trim() === ""
          ? copy.passwordRequired
          : input.password.length < 6
            ? copy.passwordTooShort
            : null,
    name:
      input.mode === "sign-up" && (input.name ?? "").trim() === ""
        ? copy.nameRequired
        : null,
  };
}

export function resetPasswordError(input: {
  password: string;
  confirm: string;
}): { password: string | null; confirm: string | null } {
  return {
    password:
      input.password.trim() === ""
        ? copy.passwordRequired
        : input.password.length < 6
          ? copy.passwordTooShort
          : null,
    confirm:
      input.confirm.trim() === ""
        ? copy.confirmPasswordRequired
        : input.password !== input.confirm
          ? copy.passwordMismatch
          : null,
  };
}

export function resetCooldownSeconds(message: string): number | null {
  const match = /\bafter (\d+) seconds?\b/i.exec(message);
  if (!match?.[1]) {
    return null;
  }
  const seconds = Number(match[1]);
  return Number.isInteger(seconds) && seconds > 0 ? seconds : null;
}

export function signUpCredentials(input: {
  email: string;
  password: string;
  name: string;
  emailRedirectTo: string;
}): {
  email: string;
  password: string;
  options: { data: { name: string }; emailRedirectTo: string };
} {
  return {
    email: input.email.trim(),
    password: input.password,
    options: {
      data: { name: input.name.trim() },
      emailRedirectTo: input.emailRedirectTo,
    },
  };
}
