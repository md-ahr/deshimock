import { PreviewPanel } from "@/components/preview-panel";
import { SchemaForm } from "@/components/schema-form";
import { pageFrame } from "@/src/ui/page-frame";

export function WorkbenchColumns() {
  return (
    <div className="grid grid-cols-1 items-start gap-8 min-[1280px]:grid-cols-[minmax(0,45%)_minmax(0,1fr)]">
      <SchemaForm />
      <div className={pageFrame.previewAside}>
        <PreviewPanel />
      </div>
    </div>
  );
}
