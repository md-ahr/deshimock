import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { profileFields, resolveProfile } from "./profile";

it("formats the signed-in profile for the account page", () => {
  expect(
    profileFields({
      name: " Ahr Web ",
      email: " ahr@example.com ",
      createdAt: "2026-10-05T07:00:00.000Z",
    }),
  ).toEqual({
    name: "Ahr Web",
    email: "ahr@example.com",
    memberSince: "Oct 5, 2026",
    memberSinceIso: "2026-10-05",
  });
  expect(
    profileFields({
      name: " ",
      email: "abc@users.deshimock.local",
      createdAt: "not-a-date",
    }),
  ).toEqual({
    name: "Account",
    email: null,
    memberSince: null,
    memberSinceIso: null,
  });
});

it("prefers the saved profile and falls back to the auth account", () => {
  expect(
    resolveProfile({
      metadataName: "Meta",
      authEmail: "auth@example.com",
      authCreatedAt: "2026-01-01T08:00:00.000Z",
      row: {
        name: " Ahr Web ",
        email: " saved@example.com ",
        created_at: "2026-10-05T07:00:00.000Z",
      },
    }),
  ).toEqual({
    name: "Ahr Web",
    email: "saved@example.com",
    memberSince: "Oct 5, 2026",
    memberSinceIso: "2026-10-05",
  });
  expect(
    resolveProfile({
      metadataName: " Meta Name ",
      authEmail: " auth@example.com ",
      authCreatedAt: "2026-10-05T07:00:00.000Z",
      row: {
        name: " ",
        email: "ABC@users.deshimock.local",
        created_at: "not-a-date",
      },
    }),
  ).toEqual({
    name: "Meta Name",
    email: "auth@example.com",
    memberSince: "Oct 5, 2026",
    memberSinceIso: "2026-10-05",
  });
  expect(
    resolveProfile({
      metadataName: 12,
      authEmail: "abc@users.deshimock.local",
      authCreatedAt: "",
      row: null,
    }),
  ).toEqual({
    name: "Account",
    email: null,
    memberSince: null,
    memberSinceIso: null,
  });
});

it("caches profile reads and drops layout cookies from settings", () => {
  const profile = readFileSync("src/ui/profile.cache.ts", "utf8");
  const panel = readFileSync("components/settings-panel.tsx", "utf8");
  const account = readFileSync("app/api/account/route.ts", "utf8");
  expect(profile).toContain('"use cache"');
  expect(profile).toContain("profileCacheTag");
  expect(profile).toContain('cacheLife("hours")');
  expect(panel).not.toContain("cookies");
  expect(panel).toContain("Suspense");
  expect(account).toContain("revalidateTag");
  expect(account).toContain("expire: 0");
});
