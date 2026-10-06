import { copy } from "../config/copy";

export function schemaStillReferenced(
  rows: { id: string; userSchemaId: string; removedAt: string | null }[],
  deleted: { id: string; userSchemaId: string },
): boolean {
  return rows.some(
    (row) =>
      row.id !== deleted.id &&
      row.userSchemaId === deleted.userSchemaId &&
      row.removedAt === null,
  );
}

export function historyDeleteDialog(): {
  title: string;
  description: string;
  cancel: string;
  confirm: string;
} {
  return {
    title: copy.historyDeleteTitle,
    description: copy.historyDeleteBody,
    cancel: copy.historyDeleteCancel,
    confirm: copy.historyDelete,
  };
}
