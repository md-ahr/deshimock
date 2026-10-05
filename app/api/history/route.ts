import { copy } from "@/src/config/copy";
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
    return Response.json(
      { message: result.status === 401 ? "Sign in" : copy.runFailure },
      { status: result.status },
    );
  }
  return Response.json({ id: result.id });
}
