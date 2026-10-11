"use client";

import { useEffect } from "react";

import { EVENTS } from "@/src/analytics/events";
import { trackEvent } from "@/src/analytics/posthog";

export function HistoryViewed() {
  useEffect(() => {
    trackEvent(EVENTS.HISTORY_VIEWED);
  }, []);
  return null;
}
