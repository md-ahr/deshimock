const DEFAULT_SECRET_NAMES = [
  "GEMINI_API_KEY",
  "GLM_API_KEY",
  "TURNSTILE_SECRET_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

export function redact(message: string, secrets: string[] = []): string {
  const merged = [
    ...secrets,
    ...DEFAULT_SECRET_NAMES.flatMap((name) => [process.env[name] ?? ""]),
  ];
  let line = message;

  for (const secret of merged) {
    if (secret.length === 0) {
      continue;
    }
    line = line.replaceAll(secret, "[redacted]");
  }

  return line
    .replace(/create\s+table[\s\S]*/i, "[redacted]")
    .replace(/model\s+\w+[\s\S]*/i, "[redacted]");
}
