export function progressLabel(
  step: { kind: "reading" } | { kind: "table"; table: string },
): string {
  if (step.kind === "reading") {
    return "Reading schema";
  }
  return `Generating ${step.table}`;
}
