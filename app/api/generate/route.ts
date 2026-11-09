import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { EVENTS } from "@/src/analytics/events";
import { trackServerEvent } from "@/src/analytics/server";
import { copy } from "@/src/config/copy";
import { readServerEnv } from "@/src/config/env";
import { guestQuota, limits, validationLimits } from "@/src/config/limits";
import { redact } from "@/src/config/redact";
import { generateRun } from "@/src/generate/run";
import { GeminiProvider } from "@/src/llm/gemini-client";
import { isModelTimeoutError } from "@/src/llm/timeout-error";
import { beginApiRoute, finishApiRoute } from "@/src/logging/api-route";
import { rateLimitHeaders } from "@/src/middleware/rate-limit-headers";
import { createSlidingWindowLimiter } from "@/src/middleware/rate-limit";
import { captureError } from "@/src/monitoring/sentry";
import { createSupabaseAdmin } from "@/src/auth/admin-client";
import type { RunLease } from "@/src/quota/inflight";
import { createRunGate } from "@/src/quota/run-gate";
import { runsLeft } from "@/src/quota/dhaka";
import { getGuestCachedRun, setGuestCachedRun } from "@/src/quota/guest-cache";
import {
  GUEST_COOKIE_NAME,
  appendGuestCookie,
  guestRunsLeft,
  guestSigningSecret,
  incrementGuestUses,
  readGuestTicket,
} from "@/src/quota/guest";
import { getUserQuota } from "@/src/quota/user-quota";
import { parseSchema } from "@/src/schema/parse";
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

function tableCount(source: string): number {
  try {
    return parseSchema(source).tables.length;
  } catch {
    return 0;
  }
}

export async function POST(request: Request) {
  let source = "";
  let userId: string | null = null;
  let lease: RunLease | null = null;
  let leaseOwner: string | null = null;
  const routeCtx = beginApiRoute("/api/generate");

  const rate = generateRateLimit.check(`generate:${clientIp(request)}`);
  const rateHeaders = rateLimitHeaders(rate);
  if (!rate.allowed) {
    finishApiRoute(routeCtx, "warn", "rate limited");
    return Response.json(
      { message: copy.rateLimited },
      { status: 429, headers: rateHeaders },
    );
  }

  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (
      Number.isFinite(contentLength) &&
      contentLength > validationLimits.maxRequestBodyBytes
    ) {
      finishApiRoute(routeCtx, "warn", "body too large");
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
      finishApiRoute(routeCtx, "warn", "invalid payload");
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
        finishApiRoute(routeCtx, "warn", "turnstile failed");
        return Response.json(
          { message: copy.runFailure },
          { status: 403, headers: rateHeaders },
        );
      }
    }

    source = body.source;
    userId = await sessionUserId();

    if (!userId) {
      const serviceRole = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
      if (serviceRole === "") {
        finishApiRoute(routeCtx, "error", "config missing");
        return Response.json(
          { message: copy.configFailure },
          { status: 502, headers: rateHeaders },
        );
      }
      const guestSecret = guestSigningSecret(serviceRole);
      const cookieStore = await cookies();
      let guestTicket = readGuestTicket(
        cookieStore.get(GUEST_COOKIE_NAME)?.value,
        guestSecret,
      );
      const guestLimit = guestQuota.maxRuns;
      const guestRemainingBefore = guestRunsLeft(guestTicket.used, guestLimit);
      if (guestRemainingBefore === 0) {
        finishApiRoute(routeCtx, "warn", "guest quota exhausted");
        return Response.json(
          { message: copy.guestSignInRequired },
          { status: 401, headers: rateHeaders },
        );
      }

      const force = body.force === true;
      if (!force) {
        const cached = getGuestCachedRun(
          guestTicket.id,
          source,
          body.rowsPerTable,
        );
        if (cached) {
          const responseHeaders = new Headers(rateHeaders);
          appendGuestCookie(
            responseHeaders,
            guestTicket,
            guestSecret,
            process.env.NODE_ENV === "production",
          );
          finishApiRoute(routeCtx, "info", "reused guest run", {
            tableCount: tableCount(source),
          });
          return Response.json(
            {
              rows: cached.rows,
              sql: cached.sql,
              json: cached.json,
              csv: cached.csv,
              runsLeft: guestRemainingBefore,
              guest: true,
              reused: true,
            },
            { headers: responseHeaders },
          );
        }
      }

      const guestOwner = `guest:${guestTicket.id}`;
      leaseOwner = guestOwner;
      lease = await runGate.tryStart(guestOwner);
      if (!lease) {
        finishApiRoute(routeCtx, "warn", "inflight run");
        return Response.json(
          { message: copy.oneRun },
          { status: 429, headers: rateHeaders },
        );
      }
      const owned = lease;
      const ownerId = guestOwner;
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
      const tables = tableCount(source);
      const result = await generateRun({
        source,
        rowsPerTable: body.rowsPerTable,
        provider,
        seed,
        maxRows: guestQuota.maxRowsPerTable,
      });
      setGuestCachedRun(guestTicket.id, source, body.rowsPerTable, {
        rows: result.rows,
        sql: result.sql,
        json: result.json,
        csv: result.csv,
      });
      guestTicket = incrementGuestUses(guestTicket);
      const responseHeaders = new Headers(rateHeaders);
      appendGuestCookie(
        responseHeaders,
        guestTicket,
        guestSecret,
        process.env.NODE_ENV === "production",
      );

      finishApiRoute(routeCtx, "info", "guest generation ok", {
        tableCount: tables,
        durationMs: Math.round(result.durationMs),
      });

      return Response.json(
        {
          rows: result.rows,
          sql: result.sql,
          json: result.json,
          csv: result.csv,
          runsLeft: guestRunsLeft(guestTicket.used, guestLimit),
          guest: true,
        },
        { headers: responseHeaders },
      );
    }

    const tables = tableCount(source);
    await trackServerEvent(userId, EVENTS.GENERATION_STARTED, {
      tableCount: tables,
      rowsPerTable: body.rowsPerTable,
    });

    const supabase = await supabaseServer();
    if (!supabase) {
      finishApiRoute(routeCtx, "error", "supabase unavailable");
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
        finishApiRoute(routeCtx, "info", "reused saved run", {
          tableCount: tables,
        });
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
      finishApiRoute(routeCtx, "warn", "quota exhausted");
      return Response.json(
        { message: copy.quota(0, quota.limit) },
        { status: 429, headers: rateHeaders },
      );
    }

    lease = await runGate.tryStart(userId);
    if (!lease) {
      finishApiRoute(routeCtx, "warn", "inflight run");
      return Response.json(
        { message: copy.oneRun },
        { status: 429, headers: rateHeaders },
      );
    }
    const owned = lease;
    leaseOwner = userId;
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

    await trackServerEvent(userId, EVENTS.GENERATION_COMPLETED, {
      tableCount: tables,
      rowsPerTable: body.rowsPerTable,
      durationMs: Math.round(result.durationMs),
      promptTokens: result.llmUsage.promptTokens,
      completionTokens: result.llmUsage.completionTokens,
    });

    finishApiRoute(routeCtx, "info", "generation ok", {
      tableCount: tables,
      durationMs: Math.round(result.durationMs),
    });

    return Response.json(
      {
        rows: result.rows,
        sql: result.sql,
        json: result.json,
        csv: result.csv,
        runsLeft: remainingBefore,
        llmUsage: result.llmUsage,
        costUsd: result.costUsd,
      },
      { headers: rateHeaders },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (validationMessages.has(message)) {
      finishApiRoute(routeCtx, "warn", "validation failed");
      return Response.json({ message }, { status: 400, headers: rateHeaders });
    }
    if (isModelTimeoutError(error)) {
      finishApiRoute(routeCtx, "warn", "model timeout");
      return Response.json(
        { message: copy.runTimeout },
        { status: 502, headers: rateHeaders },
      );
    }
    if (message === "Generation timed out") {
      finishApiRoute(routeCtx, "warn", "generation timeout");
      return Response.json(
        { message: copy.runTimeout },
        { status: 502, headers: rateHeaders },
      );
    }

    if (userId) {
      await trackServerEvent(userId, EVENTS.GENERATION_FAILED, {
        tableCount: tableCount(source),
      });
    }
    if (error instanceof Error) {
      captureError(error, { route: "/api/generate", userId });
    }

    process.stderr.write(
      `${redact(message.length > 0 ? message : copy.runFailure, [source])}\n`,
    );
    finishApiRoute(routeCtx, "error", "generation failed");
    return Response.json(
      { message: copy.runFailure },
      { status: 502, headers: rateHeaders },
    );
  } finally {
    if (lease && leaseOwner) {
      await runGate.finish(leaseOwner, lease);
    }
  }
}
