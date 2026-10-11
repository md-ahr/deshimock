import { revalidatePath, revalidateTag } from "next/cache";

import { copy } from "@/src/config/copy";
import { beginApiRoute, finishApiRoute } from "@/src/logging/api-route";
import { captureError } from "@/src/monitoring/sentry";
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
  const ctx = beginApiRoute("/api/account");
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    finishApiRoute(ctx, "warn", "invalid json");
    return Response.json({ message: copy.nameRequired }, { status: 400 });
  }

  const name = readName(body);
  const invalid = profileNameError(name);
  if (invalid) {
    return Response.json({ message: invalid }, { status: 400 });
  }

  try {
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
      finishApiRoute(ctx, "warn", "profile update failed");
      return Response.json({ message }, { status: result.status });
    }

    const targets = profileWriteTargets(result.userId);
    for (const tag of targets.tags) {
      revalidateTag(tag, { expire: 0 });
    }
    for (const path of targets.paths) {
      revalidatePath(path);
    }
    finishApiRoute(ctx, "info", "profile updated");
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Error) {
      captureError(error, { route: "/api/account" });
    }
    finishApiRoute(ctx, "error", "profile update error");
    return Response.json({ message: copy.settingsSaveFailed }, { status: 502 });
  }
}

export async function DELETE() {
  const ctx = beginApiRoute("/api/account");
  try {
    const result = await deleteSignedInAccount();
    if (!result.ok) {
      const message =
        result.status === 401
          ? "Sign in"
          : (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim() === ""
            ? copy.configFailure
            : copy.settingsDeleteFailed;
      finishApiRoute(ctx, "warn", "account delete failed");
      return Response.json({ message }, { status: result.status });
    }

    const targets = accountDeleteTargets(result.userId);
    for (const tag of targets.tags) {
      revalidateTag(tag, { expire: 0 });
    }
    for (const path of targets.paths) {
      revalidatePath(path);
    }
    finishApiRoute(ctx, "info", "account deleted");
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Error) {
      captureError(error, { route: "/api/account" });
    }
    finishApiRoute(ctx, "error", "account delete error");
    return Response.json(
      { message: copy.settingsDeleteFailed },
      { status: 502 },
    );
  }
}
