"use client";

import { useEffect } from "react";

import { initPostHog } from "@/src/analytics/posthog";

export function AnalyticsProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initPostHog();
  }, []);
  return children;
}
