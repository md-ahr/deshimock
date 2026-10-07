import { copy } from "../config/copy";
import { profileRowByUserId, signedInAuthUser } from "@/src/ui/profile.cache";

const placeholderDomain = "@users.deshimock.local";

export type ProfileFields = {
  name: string;
  email: string | null;
  memberSince: string | null;
  memberSinceIso: string | null;
};

export type ProfileRow = {
  name: string | null;
  email: string | null;
  created_at: string | null;
};

function isPlaceholderEmail(email: string): boolean {
  return email.toLowerCase().endsWith(placeholderDomain);
}

function trimmed(value: string | null | undefined): string {
  return value?.trim() ?? "";
}

function realEmail(value: string | null | undefined): string | undefined {
  const email = trimmed(value);
  if (email === "" || isPlaceholderEmail(email)) {
    return undefined;
  }
  return email;
}

function usableDate(value: string | null | undefined): string | undefined {
  const createdAt = trimmed(value);
  if (createdAt === "" || Number.isNaN(new Date(createdAt).getTime())) {
    return undefined;
  }
  return createdAt;
}

export function profileFields(input: {
  name: string | undefined;
  email: string | undefined;
  createdAt: string | undefined;
}): ProfileFields {
  const name = input.name?.trim() ?? "";
  const email = input.email?.trim() ?? "";
  const member = formatMemberSince(input.createdAt);
  return {
    name: name !== "" ? name : copy.accountFallback,
    email: email !== "" && !isPlaceholderEmail(email) ? email : null,
    memberSince: member?.label ?? null,
    memberSinceIso: member?.iso ?? null,
  };
}

export function resolveProfile(input: {
  metadataName: unknown;
  authEmail: string | null | undefined;
  authCreatedAt: string | null | undefined;
  row: ProfileRow | null;
}): ProfileFields {
  const storedName = trimmed(input.row?.name);
  const metadataName =
    typeof input.metadataName === "string" ? input.metadataName.trim() : "";
  return profileFields({
    name: storedName !== "" ? storedName : metadataName || undefined,
    email: realEmail(input.row?.email) ?? realEmail(input.authEmail),
    createdAt:
      usableDate(input.row?.created_at) ?? usableDate(input.authCreatedAt),
  });
}

function formatMemberSince(
  createdAt: string | undefined,
): { label: string; iso: string } | null {
  if (createdAt === undefined || createdAt.trim() === "") {
    return null;
  }
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  if (year === undefined || month === undefined || day === undefined) {
    return null;
  }
  return {
    iso: `${year}-${month}-${day}`,
    label: new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      dateStyle: "medium",
    }).format(date),
  };
}

export async function loadProfile(): Promise<
  { ok: true; fields: ProfileFields } | { ok: false }
> {
  try {
    const user = await signedInAuthUser();
    if (!user) {
      return { ok: false };
    }

    const row = await profileRowByUserId(user.id);

    return {
      ok: true,
      fields: resolveProfile({
        metadataName: user.user_metadata?.name,
        authEmail: user.email,
        authCreatedAt: user.created_at,
        row,
      }),
    };
  } catch {
    return { ok: false };
  }
}
