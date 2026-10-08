import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { copy } from "@/src/config/copy";
import { generationRunSignal } from "@/src/config/generation-run-signal";
import { readServerEnv } from "@/src/config/env";
import { redact } from "@/src/config/redact";
import { generateTable, ModelQuotaError } from "@/src/glm/client";
import { isModelTimeoutError } from "@/src/glm/timeout-error";
import { generateRun } from "@/src/generate/run";
import { runsToday } from "@/src/quota/history-count";
import { createSupabaseAdmin } from "@/src/auth/admin-client";
import { withGlmSlot } from "@/src/quota/glm-slot";
import type { RunLease } from "@/src/quota/inflight";
import { createRunGate } from "@/src/quota/run-gate";
import { runsLeft } from "@/src/quota/pacific";
import { findSavedRun } from "@/src/ui/history";

const runGate = createRunGate(createSupabaseAdmin());

const validationMessages = new Set<string>([
  copy.pasteTooLarge,
  copy.tooManyTables,
  copy.unrecognizedSchema,
  copy.unreadableSchema,
  copy.badRowCount,
]);

async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  if (url === "" || key === "") {
    return null;
  }

  const cookieStore = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          cookieStore.set(name, value, options);
        }
      },
    },
  });
}

async function sessionUserId(): Promise<string | null> {
  const supabase = await supabaseServer();
  if (!supabase) {
    return null;
  }
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

async function runsUsedToday(userId: string): Promise<number> {
  const supabase = await supabaseServer();
  if (!supabase) {
    return 0;
  }

  const { data, error } = await supabase
    .from("generation_history")
    .select("created_at")
    .eq("user_id", userId);
  const count = runsToday({
    rows: (data ?? null) as { created_at: string }[] | null,
    errorCode: error?.code ?? (error ? "unknown" : null),
    now: new Date(),
  });
  if (!count.ok) {
    throw new Error(copy.runFailure);
  }
  return count.count;
}

export async function POST(request: Request) {
  let source = "";
  let userId: string | null = null;
  let lease: RunLease | null = null;

  try {
    const body = (await request.json()) as {
      source?: unknown;
      rowsPerTable?: unknown;
      force?: unknown;
    };
    if (
      typeof body.source !== "string" ||
      typeof body.rowsPerTable !== "number"
    ) {
      return Response.json({ message: copy.badRowCount }, { status: 400 });
    }

    source = body.source;
    userId = await sessionUserId();
    if (!userId) {
      return Response.json({ message: "Sign in" }, { status: 401 });
    }

    const force = body.force === true;
    if (!force) {
      const existing = await findSavedRun({
        source,
        rowsPerTable: body.rowsPerTable,
      });
      if (existing.ok && existing.run) {
        const left = runsLeft(await runsUsedToday(userId));
        return Response.json({
          rows: existing.run.rows,
          sql: existing.run.sql,
          json: existing.run.json,
          csv: existing.run.csv,
          runsLeft: left,
          historyId: existing.run.id,
          reused: true,
        });
      }
    }

    const left = runsLeft(await runsUsedToday(userId));
    if (left === 0) {
      return Response.json({ message: copy.quota(0) }, { status: 429 });
    }
    lease = await runGate.tryStart(userId);
    if (!lease) {
      return Response.json({ message: copy.oneRun }, { status: 429 });
    }
    const owned = lease;
    const ownerId = userId;
    request.signal.addEventListener(
      "abort",
      () => {
        void runGate.finish(ownerId, owned);
      },
      { once: true },
    );

    const env = readServerEnv(process.env);
    const admin = createSupabaseAdmin();
    const runSignal = generationRunSignal(request.signal);
    const result = await generateRun({
      source,
      rowsPerTable: body.rowsPerTable,
      callModel: (call) =>
        withGlmSlot(admin, runSignal, () =>
          generateTable({
            apiKey: env.GLM_API_KEY,
            baseUrl: env.GLM_BASE_URL,
            model: env.GLM_MODEL,
            irJson: call.irJson,
            fetchImpl: fetch,
            signal: runSignal,
            abortMs: call.abortMs,
            maxTokens: call.maxTokens,
          }),
        ),
    });

    return Response.json({
      rows: result.rows,
      sql: result.sql,
      json: result.json,
      csv: result.csv,
      runsLeft: left,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (error instanceof ModelQuotaError) {
      return Response.json({ message: error.message }, { status: 429 });
    }
    if (validationMessages.has(message)) {
      return Response.json({ message }, { status: 400 });
    }
    if (isModelTimeoutError(error)) {
      return Response.json({ message: copy.runTimeout }, { status: 502 });
    }

    process.stderr.write(
      `${redact(message.length > 0 ? message : copy.runFailure, [
        process.env.GLM_API_KEY ?? "",
        process.env.GEMINI_API_KEY ?? "",
        source,
      ])}\n`,
    );
    return Response.json({ message: copy.runFailure }, { status: 502 });
  } finally {
    if (lease && userId) {
      await runGate.finish(userId, lease);
    }
  }
}
