import { revalidatePath, revalidateTag } from "next/cache";

import { copy } from "@/src/config/copy";
import { historyWriteTargets } from "@/src/ui/cache-tags";
import { deleteHistory, readHistory } from "@/src/ui/history";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = await readHistory(id);
  if (!result.ok) {
    return Response.json(
      { message: result.status === 401 ? "Sign in" : "Not found" },
      { status: result.status },
    );
  }
  return Response.json({
    sql: result.run.sql,
    json: result.run.json,
    csv: result.run.csv,
    rowsPerTable: result.run.rowsPerTable,
    rows: result.run.rows,
    source: result.run.source,
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const result = await deleteHistory(id);
  if (!result.ok) {
    const message =
      result.status === 401
        ? "Sign in"
        : result.status === 404
          ? "Not found"
          : (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim() === ""
            ? copy.configFailure
            : copy.historyDeleteFailed;
    return Response.json({ message }, { status: result.status });
  }
  const targets = historyWriteTargets(result.userId, id);
  for (const tag of targets.tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of targets.paths) {
    revalidatePath(path);
  }
  return Response.json({ ok: true });
}
