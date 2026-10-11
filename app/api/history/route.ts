import { revalidatePath, revalidateTag } from "next/cache";

import { copy } from "@/src/config/copy";
import { beginApiRoute, finishApiRoute } from "@/src/logging/api-route";
import { captureError } from "@/src/monitoring/sentry";
import { historyWriteTargets } from "@/src/ui/cache-tags";
import { listHistory, saveHistory } from "@/src/ui/history";

export async function GET() {
  const ctx = beginApiRoute("/api/history");
  try {
    const result = await listHistory();
    if (!result.ok) {
      finishApiRoute(ctx, "warn", "unauthorized");
      return Response.json({ message: "Sign in" }, { status: 401 });
    }
    finishApiRoute(ctx, "info", "history list ok", {
      count: result.rows.length,
    });
    return Response.json(result.rows);
  } catch (error) {
    if (error instanceof Error) {
      captureError(error, { route: "/api/history" });
    }
    finishApiRoute(ctx, "error", "history list failed");
    return Response.json({ message: copy.runFailure }, { status: 502 });
  }
}

function isCsv(value: unknown): value is Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  return Object.values(value).every((entry) => typeof entry === "string");
}

export async function POST(request: Request) {
  const ctx = beginApiRoute("/api/history");
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    finishApiRoute(ctx, "warn", "invalid json");
    return Response.json({ message: copy.runFailure }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return Response.json({ message: copy.runFailure }, { status: 400 });
  }

  const input = body as {
    schemaName?: unknown;
    source?: unknown;
    rowsPerTable?: unknown;
    sql?: unknown;
    json?: unknown;
    csv?: unknown;
    promptTokens?: unknown;
    completionTokens?: unknown;
    costUsd?: unknown;
  };
  if (
    typeof input.schemaName !== "string" ||
    typeof input.source !== "string" ||
    typeof input.rowsPerTable !== "number" ||
    typeof input.sql !== "string" ||
    typeof input.json !== "string" ||
    !isCsv(input.csv)
  ) {
    return Response.json({ message: copy.runFailure }, { status: 400 });
  }

  const promptTokens =
    typeof input.promptTokens === "number" ? input.promptTokens : undefined;
  const completionTokens =
    typeof input.completionTokens === "number"
      ? input.completionTokens
      : undefined;
  const costUsd = typeof input.costUsd === "number" ? input.costUsd : undefined;

  const result = await saveHistory({
    schemaName: input.schemaName,
    source: input.source,
    rowsPerTable: input.rowsPerTable,
    sql: input.sql,
    json: input.json,
    csv: input.csv,
    promptTokens,
    completionTokens,
    costUsd,
  });
  if (!result.ok) {
    const message =
      result.status === 401
        ? "Sign in"
        : result.status === 502 &&
            (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim() === ""
          ? copy.configFailure
          : copy.saveFailure;
    finishApiRoute(ctx, "warn", "history save failed", {
      status: result.status,
    });
    return Response.json({ message }, { status: result.status });
  }
  const targets = historyWriteTargets(result.userId, result.id);
  for (const tag of targets.tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of targets.paths) {
    revalidatePath(path);
  }
  finishApiRoute(ctx, "info", "history saved", { userId: result.userId });
  return Response.json({ id: result.id });
}
