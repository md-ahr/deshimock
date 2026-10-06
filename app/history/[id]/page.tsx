import { RunView } from "@/components/run-view";

export default function HistoryRunPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <RunView params={params} />;
}
