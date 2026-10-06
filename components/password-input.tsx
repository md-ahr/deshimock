"use client";

import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useState } from "react";

import { FieldLeadingIcon } from "@/components/icon-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "cn";
import type { AuthFieldKind } from "@/src/ui/auth-field";
import { passwordReveal } from "@/src/ui/password-field";

export function PasswordInput({
  className,
  kind = "password",
  ...props
}: Omit<React.ComponentProps<typeof Input>, "type"> & {
  kind?: Extract<AuthFieldKind, "password" | "confirm">;
}) {
  const [revealed, setRevealed] = useState(false);
  const view = passwordReveal({ revealed });
  const Icon = view.icon === "eye" ? EyeIcon : EyeOffIcon;

  return (
    <div className="relative">
      <FieldLeadingIcon kind={kind} />
      <Input
        {...props}
        type={view.type}
        className={cn("pr-8 pl-8", className)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        className="absolute top-1 right-1 active:transform-none"
        aria-label={view.label}
        aria-pressed={revealed}
        onClick={() => {
          setRevealed((open) => !open);
        }}
      >
        <Icon />
      </Button>
    </div>
  );
}
