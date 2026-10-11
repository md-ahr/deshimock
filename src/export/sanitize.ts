export function sanitizeIdentifier(name: string): string {
  return `"${name.replaceAll('"', '""')}"`;
}
