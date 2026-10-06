"use client";

import { queueAction } from "@/src/ui/action-notice";

export function notifyAction(tone: "success" | "error", message: string): void {
  queueAction(tone, message);
}
