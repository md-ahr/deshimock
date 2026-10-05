export function securityHeaders(
  supabaseOrigin: string,
  options?: { nonce?: string; dev?: boolean },
): { key: string; value: string }[] {
  const scriptSrc = ["'self'"];
  if (options?.nonce) {
    scriptSrc.push(`'nonce-${options.nonce}'`, "'strict-dynamic'");
  }
  if (options?.dev) {
    scriptSrc.push("'unsafe-eval'");
  }

  const contentSecurityPolicy = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `script-src ${scriptSrc.join(" ")}`,
    `connect-src 'self' ${supabaseOrigin}`,
  ].join("; ");

  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
    { key: "Content-Security-Policy", value: contentSecurityPolicy },
  ];
}
