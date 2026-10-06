import { Suspense } from "react";

import { AppHeader } from "@/components/app-header";
import { PageToast } from "@/components/page-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { copy } from "@/src/config/copy";
import { loadProfile, type ProfileFields } from "@/src/ui/profile";

function initials(name: string): string {
  const parts = name.split(/\s+/).filter((part) => part !== "");
  const first = parts[0]?.slice(0, 1) ?? "";
  const last =
    parts.length > 1 ? (parts[parts.length - 1]?.slice(0, 1) ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

function ProfileValue({
  value,
  iso,
  pacific,
  wrap,
}: {
  value: string | null;
  iso: string | null;
  pacific: boolean;
  wrap: "words" | "all";
}) {
  if (value === null) {
    return (
      <span className="text-muted-foreground">{copy.profileValueMissing}</span>
    );
  }

  if (pacific && iso !== null) {
    return (
      <span className="flex flex-col gap-1 sm:items-end">
        <time dateTime={iso}>{value}</time>
        <span className="text-muted-foreground text-xs">
          {copy.profilePacific}
        </span>
      </span>
    );
  }

  return (
    <span className={wrap === "all" ? "break-all" : "wrap-break-words"}>
      {value}
    </span>
  );
}

function ProfileDetails({ fields }: { fields: ProfileFields }) {
  const rows = [
    {
      label: copy.profileNameLabel,
      value: fields.name,
      iso: null,
      pacific: false,
      wrap: "words" as const,
    },
    {
      label: copy.profileEmailLabel,
      value: fields.email,
      iso: null,
      pacific: false,
      wrap: "all" as const,
    },
    {
      label: copy.profileMemberSince,
      value: fields.memberSince,
      iso: fields.memberSinceIso,
      pacific: fields.memberSince !== null,
      wrap: "words" as const,
    },
  ];

  return (
    <Card className="gap-0">
      <CardHeader className="border-b">
        <div className="flex items-center gap-4">
          <span
            aria-hidden
            className="border-border bg-muted text-foreground flex size-12 shrink-0 items-center justify-center rounded-full border text-sm font-semibold"
          >
            {initials(fields.name)}
          </span>
          <div className="min-w-0">
            <CardTitle className="truncate font-semibold">
              {fields.name}
            </CardTitle>
            <CardDescription className="truncate">
              {fields.email ?? copy.profileValueMissing}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <dl className="divide-border divide-y">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
            >
              <dt className="text-muted-foreground shrink-0 text-xs font-semibold">
                {row.label}
              </dt>
              <dd className="min-w-0 text-sm sm:max-w-[70%] sm:text-right">
                <ProfileValue
                  value={row.value}
                  iso={row.iso}
                  pacific={row.pacific}
                  wrap={row.wrap}
                />
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

async function ProfileBody() {
  const profile = await loadProfile();
  if (!profile.ok) {
    return <PageToast tone="error" message={copy.profileUnavailable} />;
  }
  return <ProfileDetails fields={profile.fields} />;
}

export function ProfilePanel() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8">
      <AppHeader />
      <section className="flex w-full max-w-2xl flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-xl font-semibold">{copy.profileTitle}</h1>
          <p className="text-muted-foreground text-base">
            {copy.profileHelper}
          </p>
        </div>
        <Suspense
          fallback={
            <Skeleton className="h-64 w-full motion-reduce:animate-none" />
          }
        >
          <ProfileBody />
        </Suspense>
      </section>
    </main>
  );
}
