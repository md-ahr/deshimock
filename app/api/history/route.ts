import { listHistory } from "@/src/ui/history";

export async function GET() {
  const result = await listHistory();
  if (!result.ok) {
    return Response.json({ message: "Sign in" }, { status: 401 });
  }
  return Response.json(result.rows);
}
