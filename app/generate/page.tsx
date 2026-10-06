import { PreviewPanel } from "@/components/preview-panel";
import { QuotaStatus } from "@/components/quota-status";
import { SchemaForm } from "@/components/schema-form";
import { WorkbenchFrame } from "@/components/workbench-frame";
import { copy } from "@/src/config/copy";

export default function GeneratePage() {
  return (
    <WorkbenchFrame>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-xl font-semibold">{copy.pageTitle}</h1>
        <QuotaStatus />
      </div>
      <div className="grid grid-cols-1 items-start gap-8 min-[1280px]:grid-cols-[minmax(0,45%)_minmax(0,1fr)]">
        <SchemaForm />
        <PreviewPanel />
      </div>
    </WorkbenchFrame>
  );
}
