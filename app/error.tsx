"use client";

import { copy } from "@/src/config/copy";
import { publicErrorMessage } from "@/src/config/public-error";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <h1>{publicErrorMessage("run")}</h1>
      <button type="button" onClick={reset}>
        {copy.tryAgain}
      </button>
    </>
  );
}
