"use client";

import { Card } from "@/components/ui/card";
import { copy } from "@/src/config/copy";

export function PreviewPanel() {
  return (
    <Card className="min-h-80 p-6">
      <p className="text-sm">{copy.emptyPreview}</p>
    </Card>
  );
}
