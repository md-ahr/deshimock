import {
  LockIcon,
  LockKeyholeIcon,
  MailIcon,
  UserRoundIcon,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { cn } from "cn";
import { authFieldIcon, type AuthFieldKind } from "@/src/ui/auth-field";

const ICONS = {
  user: UserRoundIcon,
  mail: MailIcon,
  lock: LockIcon,
  "lock-keyhole": LockKeyholeIcon,
} as const;

export function FieldLeadingIcon({ kind }: { kind: AuthFieldKind }) {
  const Icon = ICONS[authFieldIcon(kind)];
  return (
    <Icon
      aria-hidden
      className="text-muted-foreground pointer-events-none absolute top-2 left-2 size-4"
    />
  );
}

export function IconInput({
  kind,
  className,
  ...props
}: { kind: Extract<AuthFieldKind, "name" | "email"> } & React.ComponentProps<
  typeof Input
>) {
  return (
    <div className="relative">
      <FieldLeadingIcon kind={kind} />
      <Input {...props} className={cn("pl-8", className)} />
    </div>
  );
}
