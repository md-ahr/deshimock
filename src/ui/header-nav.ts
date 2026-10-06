import { copy } from "../config/copy";
import { routes } from "../config/routes";

export type HeaderNavItem = {
  href: string;
  label: string;
  active: boolean;
};

export function headerNavItems(pathname: string): HeaderNavItem[] {
  const onHistory =
    pathname === routes.history || pathname.startsWith(`${routes.history}/`);
  return [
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
}
