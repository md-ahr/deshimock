export function redact(message: string, secrets: string[]): string {
  let line = message;

  for (const secret of secrets) {
    if (secret.length === 0) {
      continue;
    }
    line = line.replaceAll(secret, "[redacted]");
  }

  return line
    .replace(/create\s+table[\s\S]*/i, "[redacted]")
    .replace(/model\s+\w+[\s\S]*/i, "[redacted]");
}
