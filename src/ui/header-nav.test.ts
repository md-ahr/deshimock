import { expect, it } from "vitest";

import { headerNavItems } from "./header-nav";

it("marks generate and history links from the pathname", () => {
  expect(headerNavItems("/")).toEqual([
    { href: "/", label: "Generate", active: true },
    { href: "/history", label: "History", active: false },
  ]);
  expect(headerNavItems("/history")).toEqual([
    { href: "/", label: "Generate", active: false },
    { href: "/history", label: "History", active: true },
  ]);
  expect(headerNavItems("/history/abc")).toEqual([
    { href: "/", label: "Generate", active: false },
    { href: "/history", label: "History", active: true },
  ]);
});
