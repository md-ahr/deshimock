"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { copy } from "@/src/config/copy";

export function AppHeader() {
  const router = useRouter();

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm font-semibold">{copy.productName}</p>
      <p className="text-xs">{copy.quota(20)}</p>
      <p className="text-muted-foreground text-xs">{copy.quotaReset}</p>
      <Button type="button" variant="outline" onClick={() => void signOut()}>
        {copy.signOut}
      </Button>
    </header>
  );
}
