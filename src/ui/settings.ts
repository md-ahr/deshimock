import { copy } from "../config/copy";
import { resetPasswordError } from "./auth-state";

export const THEME_COOKIE = "deshimock-theme";
export const THEME_EVENT = "deshimock-theme-change";
export const ACCOUNT_UPDATED_EVENT = "deshimock-account";

export type Appearance = "dark" | "light";

export type SettingsSection = {
  id: "profile" | "password" | "appearance" | "delete";
  title: string;
};

export function settingsSections(): SettingsSection[] {
  return [
    { id: "profile", title: copy.settingsProfileTitle },
    { id: "password", title: copy.resetPasswordTitle },
    { id: "appearance", title: copy.settingsAppearanceTitle },
    { id: "delete", title: copy.settingsDeleteTitle },
  ];
}

export function profileNameError(name: string): string | null {
  return name.trim() === "" ? copy.nameRequired : null;
}

export function passwordChangeError(input: {
  current: string;
  password: string;
  confirm: string;
}): {
  current: string | null;
  password: string | null;
  confirm: string | null;
} {
  const next = resetPasswordError({
    password: input.password,
    confirm: input.confirm,
  });
  return {
    current:
      input.current.trim() === "" ? copy.settingsCurrentPasswordRequired : null,
    password: next.password,
    confirm: next.confirm,
  };
}

export function deleteAccountConfirmed(input: {
  email: string | null;
  typed: string;
}): boolean {
  const email = input.email?.trim() ?? "";
  if (email === "") {
    return input.typed === "DELETE";
  }
  return input.typed.trim().toLowerCase() === email.toLowerCase();
}

export function deleteAccountDialog(): {
  title: string;
  description: string;
  cancel: string;
  confirm: string;
} {
  return {
    title: copy.settingsDeleteDialogTitle,
    description: copy.settingsDeleteHelper,
    cancel: copy.settingsDeleteCancel,
    confirm: copy.settingsDeleteAction,
  };
}

export function parseAppearance(value: string | undefined): Appearance {
  return value === "light" ? "light" : "dark";
}

export function appearanceClass(appearance: Appearance): string {
  return appearance === "dark" ? "dark" : "";
}

/** Inline script: apply the theme cookie before first paint (keeps root layout static). */
export function themeBootstrapScript(
  cookieName: string = THEME_COOKIE,
): string {
  return `(function(){try{var m=document.cookie.match(/(?:^|; )${cookieName}=([^;]*)/);var t=m?decodeURIComponent(m[1]):"dark";if(t!=="light")t="dark";var r=document.documentElement;r.classList.toggle("dark",t==="dark");r.style.colorScheme=t}catch(e){}})()`;
}

export function nextAppearance(current: Appearance): Appearance {
  return current === "dark" ? "light" : "dark";
}

export function themeToggleLabel(current: Appearance): string {
  return current === "dark" ? copy.themeToLight : copy.themeToDark;
}
