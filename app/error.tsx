"use client";

import { ThemeToggle } from "@/components/theme-toggle";
import { copy } from "@/src/config/copy";
import { publicErrorMessage } from "@/src/config/public-error";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <header className="border-border flex items-center justify-end border-b pb-6">
        <ThemeToggle />
      </header>
      <h1>{publicErrorMessage("run")}</h1>
      <button type="button" onClick={reset}>
        {copy.tryAgain}
      </button>
    </main>
  );
}
