import { copy } from "../config/copy";
import { routes } from "../config/routes";

export type HeaderNavItem = {
  href: string;
  label: string;
  active: boolean;
};

export function headerNavItems(
  pathname: string,
  signedIn = true,
): HeaderNavItem[] {
  const onHistory =
    pathname === routes.history || pathname.startsWith(`${routes.history}/`);
  const items: HeaderNavItem[] = [
    {
      href: routes.workbench,
      label: copy.navGenerate,
      active: pathname === routes.workbench,
    },
    {
      href: routes.history,
      label: copy.historyTitle,
      active: onHistory,
    },
  ];
  if (!signedIn) {
    return items.filter((item) => item.href === routes.workbench);
  }
  return items;
}
