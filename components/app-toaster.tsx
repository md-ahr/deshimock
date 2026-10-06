"use client";

import { Suspense } from "react";

import { Toaster } from "@/components/ui/sonner";
import { useAppearance } from "@/components/theme-toggle";

function ThemedToaster() {
  const theme = useAppearance();
  return (
    <Toaster theme={theme} richColors position="top-right" duration={5000} />
  );
}

export function AppToaster() {
  return (
    <Suspense fallback={null}>
      <ThemedToaster />
    </Suspense>
  );
}
