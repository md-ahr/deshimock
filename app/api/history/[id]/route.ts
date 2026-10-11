import { revalidatePath, revalidateTag } from "next/cache";

import { copy } from "@/src/config/copy";
import { beginApiRoute, finishApiRoute } from "@/src/logging/api-route";
import { captureError } from "@/src/monitoring/sentry";
import { historyWriteTargets } from "@/src/ui/cache-tags";
import { deleteHistory, readHistory } from "@/src/ui/history";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = beginApiRoute("/api/history/[id]");
  const { id } = await params;
  try {
    const result = await readHistory(id);
    if (!result.ok) {
      finishApiRoute(ctx, "warn", "history read failed", {
        status: result.status,
      });
      return Response.json(
        { message: result.status === 401 ? "Sign in" : "Not found" },
        { status: result.status },
      );
    }
    finishApiRoute(ctx, "info", "history read ok");
    return Response.json({
      sql: result.run.sql,
      json: result.run.json,
      csv: result.run.csv,
      rowsPerTable: result.run.rowsPerTable,
      rows: result.run.rows,
      source: result.run.source,
    });
  } catch (error) {
    if (error instanceof Error) {
      captureError(error, { route: "/api/history/[id]" });
    }
    finishApiRoute(ctx, "error", "history read error");
    return Response.json({ message: copy.runFailure }, { status: 502 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const ctx = beginApiRoute("/api/history/[id]");
  const { id } = await params;
  try {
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
      finishApiRoute(ctx, "warn", "history delete failed");
      return Response.json({ message }, { status: result.status });
    }
    const targets = historyWriteTargets(result.userId, id);
    for (const tag of targets.tags) {
      revalidateTag(tag, { expire: 0 });
    }
    for (const path of targets.paths) {
      revalidatePath(path);
    }
    finishApiRoute(ctx, "info", "history deleted");
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Error) {
      captureError(error, { route: "/api/history/[id]" });
    }
    finishApiRoute(ctx, "error", "history delete error");
    return Response.json(
      { message: copy.historyDeleteFailed },
      { status: 502 },
    );
  }
}
