import { createHmac, timingSafeEqual } from "node:crypto";

import { guestQuota } from "../config/limits";
import { runsLeft } from "./dhaka";

export const GUEST_COOKIE_NAME = "dm_guest";

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export type GuestTicket = {
  id: string;
  used: number;
};

export function guestRunsLeft(
  used: number,
  limit: number = guestQuota.maxRuns,
): number {
  return runsLeft(used, limit);
}

export function newGuestTicket(): GuestTicket {
  return { id: crypto.randomUUID(), used: 0 };
}

export function incrementGuestUses(ticket: GuestTicket): GuestTicket {
  return { ...ticket, used: ticket.used + 1 };
}

export function signGuestPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function verifyGuestSignature(
  payload: string,
  signature: string,
  secret: string,
): boolean {
  const expected = signGuestPayload(payload, secret);
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

export function serializeGuestCookie(
  ticket: GuestTicket,
  secret: string,
): string {
  const used = String(ticket.used);
  const payload = `${ticket.id}:${used}`;
  const sig = signGuestPayload(payload, secret);
  return `${payload}:${sig}`;
}

export function parseGuestCookie(
  value: string | undefined,
  secret: string,
): GuestTicket | null {
  if (value === undefined || value.trim() === "") {
    return null;
  }
  const parts = value.split(":");
  if (parts.length !== 3) {
    return null;
  }
  const [id, usedText, sig] = parts;
  if (id === undefined || usedText === undefined || sig === undefined) {
    return null;
  }
  if (id.length < 8) {
    return null;
  }
  const used = Number(usedText);
  if (!Number.isInteger(used) || used < 0) {
    return null;
  }
  const payload = `${id}:${usedText}`;
  if (!verifyGuestSignature(payload, sig, secret)) {
    return null;
  }
  return { id, used };
}

export function readGuestTicket(
  cookieValue: string | undefined,
  secret: string,
): GuestTicket {
  return parseGuestCookie(cookieValue, secret) ?? newGuestTicket();
}

export function guestCookieOptions(secure: boolean): {
  httpOnly: true;
  sameSite: "lax";
  path: "/";
  maxAge: number;
  secure: boolean;
} {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
    secure,
  };
}

export function guestSigningSecret(serviceRoleKey: string): string {
  return serviceRoleKey.trim();
}

export function appendGuestCookie(
  headers: Headers,
  ticket: GuestTicket,
  secret: string,
  secure: boolean,
): void {
  const value = serializeGuestCookie(ticket, secret);
  const opts = guestCookieOptions(secure);
  const parts = [
    `${GUEST_COOKIE_NAME}=${value}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${opts.maxAge}`,
  ];
  if (secure) {
    parts.push("Secure");
  }
  headers.append("Set-Cookie", parts.join("; "));
}
