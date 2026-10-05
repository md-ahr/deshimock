"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import { pacificDay, runsLeft } from "@/src/quota/pacific";

export function AppHeader() {
  const router = useRouter();
  const [left, setLeft] = useState<number>(limits.runsPerPacificDay);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: userData } = await supabase.auth.getUser();
        if (!userData.user) {
          return;
        }

        const { data } = await supabase
          .from("generation_history")
          .select("created_at")
          .eq("user_id", userData.user.id);
        const today = pacificDay(new Date());
        const used = ((data ?? []) as { created_at: string }[]).filter(
          (row) => pacificDay(new Date(row.created_at)) === today,
        ).length;
        if (active) {
          setLeft(runsLeft(used));
        }
      } catch {
        // Keep the daily cap when the account count cannot be read.
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-sm font-semibold">{copy.productName}</p>
      <p className="text-xs">{copy.quota(left)}</p>
      <p className="text-muted-foreground text-xs">{copy.quotaReset}</p>
      <Button type="button" variant="outline" onClick={() => void signOut()}>
        {copy.signOut}
      </Button>
    </header>
  );
}
