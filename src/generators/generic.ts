const LOREM_WORDS = ["Lorem", "ipsum", "dolor", "sit", "amet"];

export function generateGenericText(index: number, seed: number): string {
  const wordCount = ((index + seed) % 5) + 3;
  return Array.from(
    { length: wordCount },
    (_, i) => LOREM_WORDS[(index + seed + i) % LOREM_WORDS.length],
  ).join(" ");
}

export function generateGenericInt(index: number, seed: number): number {
  return (index + seed) % 1_000_000;
}

export function generateGenericFloat(index: number, seed: number): number {
  return ((index + seed) % 100_000) / 100;
}

export function generateGenericBool(index: number, seed: number): boolean {
  return (index + seed) % 2 === 0;
}

export function generateGenericUuid(index: number, seed: number): string {
  const hex = (n: number) => n.toString(16).padStart(8, "0");
  return `${hex(index)}-${hex(seed).slice(0, 4)}-4${hex(seed).slice(4, 7)}-8${hex(index + seed).slice(0, 3)}-${hex(index * seed).slice(0, 12)}`;
}

export function generateGenericTimestamp(index: number, seed: number): string {
  const base = new Date("2024-01-01T00:00:00.000Z");
  base.setUTCHours(base.getUTCHours() + index + seed);
  return base.toISOString();
}

export function generateGenericDate(index: number, seed: number): string {
  const ts = generateGenericTimestamp(index, seed);
  return ts.split("T")[0]!;
}

export function generateGenericEmail(index: number, seed: number): string {
  return `user${index + seed}@example.com`;
}

export function generateGenericUrl(index: number, seed: number): string {
  return `https://example.com/page/${index + seed}`;
}
