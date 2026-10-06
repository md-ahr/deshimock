export function defaultSchemaName(tableNames: string[]): string {
  return tableNames[0] ?? "Schema";
}

export type SavedSchemaOption = { id: string; schemaName: string };

export function savedSchemaOptions(
  rows: { id: string; schemaName: string; createdAt: string }[],
): SavedSchemaOption[] {
  return [...rows]
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map(({ id, schemaName }) => ({ id, schemaName }));
}

export function savedSchemaLabel(
  options: SavedSchemaOption[],
  id: string,
): string {
  return options.find((row) => row.id === id)?.schemaName ?? "";
}

export function savedSchemaItems(
  options: SavedSchemaOption[],
): { value: string; label: string }[] {
  return options.map((row) => ({ value: row.id, label: row.schemaName }));
}
