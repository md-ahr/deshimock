import { redact } from "../config/redact";

type LogLevel = "debug" | "info" | "warn" | "error";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId?: string;
  userId?: string;
  route?: string;
  durationMs?: number;
  [key: string]: unknown;
}

function secretValues(): string[] {
  return [
    process.env.GEMINI_API_KEY,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.TURNSTILE_SECRET_KEY,
    process.env.POSTHOG_API_KEY,
  ].filter((value): value is string => (value ?? "").length > 0);
}

function redactData(
  data: Record<string, unknown> | undefined,
  secrets: string[],
): Record<string, unknown> | undefined {
  if (!data) {
    return undefined;
  }
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === "string") {
      next[key] = redact(value, secrets);
    } else {
      next[key] = value;
    }
  }
  return next;
}

export type RouteLogger = {
  log: (
    level: LogLevel,
    message: string,
    data?: Record<string, unknown>,
  ) => void;
  info: (message: string, data?: Record<string, unknown>) => void;
  warn: (message: string, data?: Record<string, unknown>) => void;
  error: (message: string, data?: Record<string, unknown>) => void;
};

export function createLogger(context: {
  requestId: string;
  route: string;
  userId?: string;
}): RouteLogger {
  const secrets = secretValues();

  function log(
    level: LogLevel,
    message: string,
    data?: Record<string, unknown>,
  ): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message: redact(message, secrets),
      requestId: context.requestId,
      route: context.route,
      userId: context.userId,
      ...redactData(data, secrets),
    };
    process.stdout.write(`${JSON.stringify(entry)}\n`);
  }

  return {
    log,
    info: (message, data) => log("info", message, data),
    warn: (message, data) => log("warn", message, data),
    error: (message, data) => log("error", message, data),
  };
}
