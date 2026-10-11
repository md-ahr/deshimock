import { copy } from "../config/copy";
import { routes } from "../config/routes";

export function accountMenuIdentity(input: {
  name: string | undefined;
  email: string | undefined;
}): { trigger: string; email: string | null } {
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim() ?? "";
  return {
    trigger: name !== "" ? name : copy.accountFallback,
    email: email !== "" ? email : null,
  };
}

export function accountMenuLinks(): { href: string; label: string }[] {
  return [
    { href: "/profile", label: copy.profileTitle },
    { href: routes.history, label: copy.historyTitle },
    { href: "/settings", label: copy.settingsTitle },
  ];
}
