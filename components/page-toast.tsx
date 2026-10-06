"use client";

import { useEffect } from "react";

import { notifyAction } from "@/components/notify-action";

export function PageToast({
  tone,
  message,
}: {
  tone: "success" | "error";
  message: string;
}) {
  useEffect(() => {
    notifyAction(tone, message);
  }, [tone, message]);

  return null;
}
