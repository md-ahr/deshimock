import { expect, it } from "vitest";
import { securityHeaders } from "./headers";

it("sets browser headers that omit the Gemini host", () => {
  const headers = Object.fromEntries(
    securityHeaders("https://example.supabase.co").map((header) => [
      header.key,
      header.value,
    ]),
  );
  expect(headers["X-Content-Type-Options"]).toBe("nosniff");
  expect(headers["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["X-Frame-Options"]).toBe("DENY");
  expect(headers["Permissions-Policy"]).toBe(
    "camera=(), microphone=(), geolocation=()",
  );
  expect(headers["Content-Security-Policy"]).toContain(
    "connect-src 'self' https://example.supabase.co",
  );
  expect(headers["Content-Security-Policy"]).toContain(
    "frame-ancestors 'none'",
  );
  expect(headers["Content-Security-Policy"]).not.toContain("googleapis.com");
  expect(headers["Content-Security-Policy"]).not.toContain(
    "generativelanguage",
  );
});

it("allows one nonce and dev eval for next scripts", () => {
  const headers = Object.fromEntries(
    securityHeaders("https://example.supabase.co", {
      nonce: "abc",
      dev: true,
    }).map((header) => [header.key, header.value]),
  );
  expect(headers["Content-Security-Policy"]).toContain("'nonce-abc'");
  expect(headers["Content-Security-Policy"]).toContain("'unsafe-eval'");
  expect(headers["Content-Security-Policy"]).not.toContain("googleapis.com");
});
