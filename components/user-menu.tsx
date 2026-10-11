"use client";

import {
  ChevronDownIcon,
  HistoryIcon,
  LogOutIcon,
  SettingsIcon,
  UserRoundIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { notifyAction } from "@/components/notify-action";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { copy } from "@/src/config/copy";
import { accountMenuIdentity, accountMenuLinks } from "@/src/ui/account-menu";
import { ACCOUNT_UPDATED_EVENT } from "@/src/ui/settings";
import { cn } from "cn";

const accountMenuIcons: Record<string, typeof UserRoundIcon> = {
  "/profile": UserRoundIcon,
  "/history": HistoryIcon,
  "/settings": SettingsIcon,
};

export function UserMenu() {
  return (
    <Suspense
      fallback={
        <Skeleton aria-hidden className="h-9 w-36 motion-reduce:animate-none" />
      }
    >
      <UserMenuControl />
    </Suspense>
  );
}

function UserMenuControl() {
  const router = useRouter();
  const pathname = usePathname();
  const [identity, setIdentity] = useState(() =>
    accountMenuIdentity({ name: undefined, email: undefined }),
  );

  useEffect(() => {
    let active = true;

    async function loadIdentity() {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: userData } = await supabase.auth.getUser();
        const user = userData.user;
        if (!active || !user) {
          return;
        }
        const { data: profile } = await supabase
          .from("users")
          .select("name")
          .eq("id", user.id)
          .maybeSingle();
        const profileName = profile?.name;
        const metadataName = user.user_metadata?.name;
        const name =
          typeof profileName === "string" && profileName.trim() !== ""
            ? profileName
            : typeof metadataName === "string"
              ? metadataName
              : undefined;
        if (active) {
          setIdentity(
            accountMenuIdentity({
              name,
              email: user.email,
            }),
          );
        }
      } catch {
        // Menu falls back to a generic account label.
      }
    }

    function refresh() {
      void loadIdentity();
    }

    window.addEventListener(ACCOUNT_UPDATED_EVENT, refresh);
    void loadIdentity();

    return () => {
      active = false;
      window.removeEventListener(ACCOUNT_UPDATED_EVENT, refresh);
    };
  }, []);

  async function signOut() {
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signOut();
      if (error) {
        notifyAction("error", error.message);
        return;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : copy.signOut;
      notifyAction("error", message);
      return;
    }
    notifyAction("success", copy.signedOutSuccess);
    router.push("/login");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        type="button"
        aria-label={`${copy.accountFallback}: ${identity.trigger}`}
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-9 max-w-56 gap-2 px-2 sm:max-w-[16rem]",
        )}
      >
        <span
          aria-hidden
          className="bg-muted text-foreground flex size-7 shrink-0 items-center justify-center rounded-full"
        >
          <UserRoundIcon className="size-4" />
        </span>
        <span className="min-w-0 flex-1 truncate text-left text-sm font-normal">
          {identity.trigger}
        </span>
        <ChevronDownIcon className="text-muted-foreground size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <span className="text-muted-foreground block text-xs">
              {copy.signedInAs}
            </span>
            <span className="text-foreground block truncate text-sm">
              {identity.email ?? identity.trigger}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {accountMenuLinks().map((item) => {
          const active = pathname === item.href;
          const Icon = accountMenuIcons[item.href];
          return (
            <DropdownMenuItem
              key={item.href}
              nativeButton={false}
              render={<Link href={item.href} />}
              aria-current={active ? "page" : undefined}
              className="cursor-pointer gap-2"
            >
              {Icon ? <Icon /> : null}
              {item.label}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="cursor-pointer gap-2"
          onClick={() => {
            void signOut();
          }}
        >
          <LogOutIcon />
          {copy.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
