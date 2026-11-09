import { expect, it } from "vitest";

import { guestQuota } from "../config/limits";
import {
  GUEST_COOKIE_NAME,
  guestRunsLeft,
  incrementGuestUses,
  newGuestTicket,
  parseGuestCookie,
  serializeGuestCookie,
  signGuestPayload,
} from "./guest";

const secret = "test-guest-signing-secret";

it("tracks remaining guest runs up to the configured cap", () => {
  expect(guestRunsLeft(0)).toBe(guestQuota.maxRuns);
  expect(guestRunsLeft(4)).toBe(1);
  expect(guestRunsLeft(5)).toBe(0);
  expect(guestRunsLeft(99)).toBe(0);
});

it("round-trips a signed guest cookie and rejects tampering", () => {
  const ticket = newGuestTicket();
  const value = serializeGuestCookie(ticket, secret);
  expect(parseGuestCookie(value, secret)).toEqual(ticket);

  const bumped = incrementGuestUses(ticket);
  expect(bumped.used).toBe(1);
  expect(
    parseGuestCookie(serializeGuestCookie(bumped, secret), secret),
  ).toEqual(bumped);

  const [id, used, sig] = value.split(":");
  const tampered = `${id}:${Number(used) + 1}:${sig}`;
  expect(parseGuestCookie(tampered, secret)).toBeNull();
  expect(parseGuestCookie("not-a-cookie", secret)).toBeNull();
});

it("exposes a stable cookie name for routes", () => {
  expect(GUEST_COOKIE_NAME).toBe("dm_guest");
  expect(signGuestPayload("a:b", secret).length).toBeGreaterThan(8);
});
