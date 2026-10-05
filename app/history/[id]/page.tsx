import { RunView } from "@/components/run-view";

export default async function HistoryRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RunView id={id} />;
}
