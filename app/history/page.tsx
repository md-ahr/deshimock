import { HistoryTable } from "@/components/history-table";
import { HistoryViewed } from "@/components/history-viewed";

export default function HistoryPage() {
  return (
    <>
      <HistoryViewed />
      <HistoryTable />
    </>
  );
}
