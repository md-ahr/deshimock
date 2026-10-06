import { QuotaStatus } from "@/components/quota-status";
import { WorkbenchColumns } from "@/components/workbench-columns";
import { WorkbenchFrame } from "@/components/workbench-frame";
import { copy } from "@/src/config/copy";

export default function GeneratePage() {
  return (
    <WorkbenchFrame>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-xl font-semibold">{copy.pageTitle}</h1>
        <QuotaStatus />
      </div>
      <WorkbenchColumns />
    </WorkbenchFrame>
  );
}
