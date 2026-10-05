import { AppHeader } from "@/components/app-header";
import { PreviewPanel } from "@/components/preview-panel";
import { SchemaForm } from "@/components/schema-form";
import { copy } from "@/src/config/copy";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <h1 className="text-xl font-semibold">{copy.pageTitle}</h1>
      <div className="grid grid-cols-1 items-start gap-8 min-[1280px]:grid-cols-[minmax(0,45%)_minmax(0,1fr)]">
        <SchemaForm />
        <PreviewPanel />
      </div>
    </main>
  );
}
