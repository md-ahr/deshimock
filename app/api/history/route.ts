import { revalidatePath, revalidateTag } from "next/cache";

import { copy } from "@/src/config/copy";
import { historyWriteTargets } from "@/src/ui/cache-tags";
import { listHistory, saveHistory } from "@/src/ui/history";

export async function GET() {
  const result = await listHistory();
  if (!result.ok) {
    return Response.json({ message: "Sign in" }, { status: 401 });
  }
  return Response.json(result.rows);
}

function isCsv(value: unknown): value is Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  return Object.values(value).every((entry) => typeof entry === "string");
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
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

  const result = await saveHistory({
    schemaName: input.schemaName,
    source: input.source,
    rowsPerTable: input.rowsPerTable,
    sql: input.sql,
    json: input.json,
    csv: input.csv,
  });
  if (!result.ok) {
    const message =
      result.status === 401
        ? "Sign in"
        : result.status === 502 &&
            (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim() === ""
          ? copy.configFailure
          : copy.saveFailure;
    return Response.json({ message }, { status: result.status });
  }
  const targets = historyWriteTargets(result.userId, result.id);
  for (const tag of targets.tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of targets.paths) {
    revalidatePath(path);
  }
  return Response.json({ id: result.id });
}
