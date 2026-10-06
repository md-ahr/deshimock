import { copy } from "../config/copy";

export type HeaderNavItem = {
  href: string;
  label: string;
  active: boolean;
};

export function headerNavItems(pathname: string): HeaderNavItem[] {
  const onHistory = pathname === "/history" || pathname.startsWith("/history/");
  return [
    { href: "/", label: copy.navGenerate, active: pathname === "/" },
    {
      href: "/history",
      label: copy.historyTitle,
      active: onHistory,
    },
  ];
}
