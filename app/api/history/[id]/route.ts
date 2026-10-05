import { readHistory } from "@/src/ui/history";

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
