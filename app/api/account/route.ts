import { revalidatePath, revalidateTag } from "next/cache";

import { copy } from "@/src/config/copy";
import { accountDeleteTargets, profileWriteTargets } from "@/src/ui/cache-tags";
import { deleteSignedInAccount, updateAccountName } from "@/src/ui/account";
import { profileNameError } from "@/src/ui/settings";

function readName(body: unknown): string {
  if (typeof body !== "object" || body === null || !("name" in body)) {
    return "";
  }
  const name = (body as { name: unknown }).name;
  return typeof name === "string" ? name : "";
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ message: copy.nameRequired }, { status: 400 });
  }

  const name = readName(body);
  const invalid = profileNameError(name);
  if (invalid) {
    return Response.json({ message: invalid }, { status: 400 });
  }

  const result = await updateAccountName(name);
  if (!result.ok) {
    const message =
      result.status === 401
        ? "Sign in"
        : result.status === 400
          ? copy.nameRequired
          : (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim() === ""
            ? copy.configFailure
            : copy.settingsSaveFailed;
    return Response.json({ message }, { status: result.status });
  }

  const targets = profileWriteTargets(result.userId);
  for (const tag of targets.tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of targets.paths) {
    revalidatePath(path);
  }
  return Response.json({ ok: true });
}

export async function DELETE() {
  const result = await deleteSignedInAccount();
  if (!result.ok) {
    const message =
      result.status === 401
        ? "Sign in"
        : (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim() === ""
          ? copy.configFailure
          : copy.settingsDeleteFailed;
    return Response.json({ message }, { status: result.status });
  }

  const targets = accountDeleteTargets(result.userId);
  for (const tag of targets.tags) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const path of targets.paths) {
    revalidatePath(path);
  }
  return Response.json({ ok: true });
}
