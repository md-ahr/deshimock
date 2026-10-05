export function defaultSchemaName(tableNames: string[]): string {
  return tableNames[0] ?? "Schema";
}

export function savedSchemaOptions(
  rows: { id: string; schemaName: string; createdAt: string }[],
): { id: string; schemaName: string }[] {
  return [...rows]
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map(({ id, schemaName }) => ({ id, schemaName }));
}
