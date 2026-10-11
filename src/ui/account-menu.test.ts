import { expect, it } from "vitest";

import { accountMenuIdentity, accountMenuLinks } from "./account-menu";

it("shows the account name on the trigger and keeps the email for the menu", () => {
  expect(
    accountMenuIdentity({
      name: " Ahr Web ",
      email: "ahr.web.pro@gmail.com",
    }),
  ).toEqual({
    trigger: "Ahr Web",
    email: "ahr.web.pro@gmail.com",
  });
  expect(accountMenuIdentity({ name: "  ", email: undefined })).toEqual({
    trigger: "Account",
    email: null,
  });
});

it("puts Profile, History, and Settings in the account menu", () => {
  expect(accountMenuLinks()).toEqual([
    { href: "/profile", label: "Profile" },
    { href: "/history", label: "History" },
    { href: "/settings", label: "Settings" },
  ]);
});
