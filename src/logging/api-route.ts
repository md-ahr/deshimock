import { createLogger, type RouteLogger } from "./logger";
import { generateRequestId } from "./request-id";

export type ApiRouteContext = {
  requestId: string;
  logger: RouteLogger;
  started: number;
};

export function beginApiRoute(route: string, userId?: string): ApiRouteContext {
  const requestId = generateRequestId();
  return {
    requestId,
    logger: createLogger({ requestId, route, userId }),
    started: performance.now(),
  };
}

export function finishApiRoute(
  ctx: ApiRouteContext,
  level: "info" | "warn" | "error",
  message: string,
  data?: Record<string, unknown>,
): void {
  ctx.logger[level](message, {
    durationMs: Math.round(performance.now() - ctx.started),
    ...data,
  });
}
