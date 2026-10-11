import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { copy } from "@/src/config/copy";
import { readServerEnv } from "@/src/config/env";
import { limits, validationLimits } from "@/src/config/limits";
import { redact } from "@/src/config/redact";
import { generateRun } from "@/src/generate/run";
import { GeminiProvider } from "@/src/llm/gemini-client";
import { isModelTimeoutError } from "@/src/llm/timeout-error";
import { rateLimitHeaders } from "@/src/middleware/rate-limit-headers";
import { createSlidingWindowLimiter } from "@/src/middleware/rate-limit";
import { createSupabaseAdmin } from "@/src/auth/admin-client";
import type { RunLease } from "@/src/quota/inflight";
import { createRunGate } from "@/src/quota/run-gate";
import { runsLeft } from "@/src/quota/dhaka";
import { getUserQuota } from "@/src/quota/user-quota";
import { verifyTurnstile } from "@/src/turnstile/verify";
import { findSavedRun } from "@/src/ui/history";

const runGate = createRunGate(createSupabaseAdmin());
const generateRateLimit = createSlidingWindowLimiter({
  windowMs: limits.rateLimit.windowMs,
  maxRequests: limits.rateLimit.generatePerMinute,
});

const validationMessages = new Set<string>([
  copy.pasteTooLarge,
  copy.tooManyTables,
  copy.unrecognizedSchema,
  copy.unreadableSchema,
  copy.badRowCount,
  copy.disallowedSchemaPattern,
]);

function clientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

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

export async function POST(request: Request) {
  let source = "";
  let userId: string | null = null;
  let lease: RunLease | null = null;

  const rate = generateRateLimit.check(`generate:${clientIp(request)}`);
  const rateHeaders = rateLimitHeaders(rate);
  if (!rate.allowed) {
    return Response.json(
      { message: copy.runFailure },
      { status: 429, headers: rateHeaders },
    );
  }

  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (
      Number.isFinite(contentLength) &&
      contentLength > validationLimits.maxRequestBodyBytes
    ) {
      return Response.json(
        { message: copy.pasteTooLarge },
        { status: 400, headers: rateHeaders },
      );
    }

    const body = (await request.json()) as {
      source?: unknown;
      rowsPerTable?: unknown;
      force?: unknown;
      seed?: unknown;
      turnstileToken?: unknown;
    };
    if (
      typeof body.source !== "string" ||
      typeof body.rowsPerTable !== "number"
    ) {
      return Response.json(
        { message: copy.badRowCount },
        { status: 400, headers: rateHeaders },
      );
    }

    const turnstileSecret = (process.env.TURNSTILE_SECRET_KEY ?? "").trim();
    if (turnstileSecret.length > 0) {
      const token =
        typeof body.turnstileToken === "string" ? body.turnstileToken : "";
      if (
        token.length === 0 ||
        !(await verifyTurnstile(token, turnstileSecret))
      ) {
        return Response.json(
          { message: copy.runFailure },
          { status: 403, headers: rateHeaders },
        );
      }
    }

    source = body.source;
    userId = await sessionUserId();
    if (!userId) {
      return Response.json(
        { message: "Sign in" },
        { status: 401, headers: rateHeaders },
      );
    }

    const supabase = await supabaseServer();
    if (!supabase) {
      return Response.json(
        { message: copy.runFailure },
        { status: 502, headers: rateHeaders },
      );
    }

    const quota = await getUserQuota(supabase, userId);
    const remainingBefore = runsLeft(quota.runsToday, quota.limit);

    const force = body.force === true;
    if (!force) {
      const existing = await findSavedRun({
        source,
        rowsPerTable: body.rowsPerTable,
      });
      if (existing.ok && existing.run) {
        return Response.json(
          {
            rows: existing.run.rows,
            sql: existing.run.sql,
            json: existing.run.json,
            csv: existing.run.csv,
            runsLeft: remainingBefore,
            historyId: existing.run.id,
            reused: true,
          },
          { headers: rateHeaders },
        );
      }
    }

    if (remainingBefore === 0) {
      return Response.json(
        { message: copy.quota(0, quota.limit) },
        { status: 429, headers: rateHeaders },
      );
    }

    lease = await runGate.tryStart(userId);
    if (!lease) {
      return Response.json(
        { message: copy.oneRun },
        { status: 429, headers: rateHeaders },
      );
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
    const seed =
      typeof body.seed === "number" && Number.isFinite(body.seed)
        ? body.seed
        : undefined;
    const provider = new GeminiProvider({ apiKey: env.GEMINI_API_KEY });
    const result = await generateRun({
      source,
      rowsPerTable: body.rowsPerTable,
      provider,
      seed,
      maxRows: quota.maxRowsPerTable,
    });

    return Response.json(
      {
        rows: result.rows,
        sql: result.sql,
        json: result.json,
        csv: result.csv,
        runsLeft: remainingBefore,
      },
      { headers: rateHeaders },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (validationMessages.has(message)) {
      return Response.json({ message }, { status: 400, headers: rateHeaders });
    }
    if (isModelTimeoutError(error)) {
      return Response.json(
        { message: copy.runTimeout },
        { status: 502, headers: rateHeaders },
      );
    }

    process.stderr.write(
      `${redact(message.length > 0 ? message : copy.runFailure, [source])}\n`,
    );
    return Response.json(
      { message: copy.runFailure },
      { status: 502, headers: rateHeaders },
    );
  } finally {
    if (lease && userId) {
      await runGate.finish(userId, lease);
    }
  }
}
