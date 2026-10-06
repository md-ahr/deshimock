"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { Suspense, useSyncExternalStore, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  nextAppearance,
  THEME_COOKIE,
  THEME_EVENT,
  themeToggleLabel,
  type Appearance,
} from "@/src/ui/settings";

export function applyAppearance(next: Appearance) {
  document.documentElement.classList.toggle("dark", next === "dark");
  document.documentElement.style.colorScheme = next;
  document.cookie = `${THEME_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: next }));
}

function subscribeAppearance(onStoreChange: () => void) {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(THEME_EVENT, onStoreChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange);
  };
}

function appearanceSnapshot(): Appearance {
  if (typeof document === "undefined") {
    return "dark";
  }
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function appearanceServerSnapshot(): Appearance {
  return "dark";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return children;
}

export function useAppearance(): Appearance {
  return useSyncExternalStore(
    subscribeAppearance,
    appearanceSnapshot,
    appearanceServerSnapshot,
  );
}

export function ThemeToggle() {
  return (
    <Suspense
      fallback={
        <Skeleton aria-hidden className="size-9 motion-reduce:animate-none" />
      }
    >
      <ThemeToggleControl />
    </Suspense>
  );
}

function ThemeToggleControl() {
  const appearance = useAppearance();
  const Icon = appearance === "dark" ? SunIcon : MoonIcon;

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-lg"
      className="cursor-pointer"
      aria-label={themeToggleLabel(appearance)}
      onClick={() => {
        applyAppearance(nextAppearance(appearance));
      }}
    >
      <Icon />
    </Button>
  );
}
