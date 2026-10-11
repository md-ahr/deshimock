import * as Sentry from "@sentry/nextjs";

let initialized = false;

function scrubEvent(event: Sentry.ErrorEvent): Sentry.ErrorEvent {
  if (event.request?.data) {
    delete event.request.data;
  }
  if (event.request?.cookies) {
    delete event.request.cookies;
  }
  return event;
}

export function initSentry(): void {
  if (initialized) {
    return;
  }
  const dsn = (process.env.NEXT_PUBLIC_SENTRY_DSN ?? "").trim();
  if (dsn.length === 0) {
    return;
  }
  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
    beforeSend(event) {
      return scrubEvent(event);
    },
  });
  initialized = true;
}

export function captureError(
  error: Error,
  context?: Record<string, unknown>,
): void {
  const dsn = (process.env.NEXT_PUBLIC_SENTRY_DSN ?? "").trim();
  if (dsn.length === 0) {
    return;
  }
  if (!initialized) {
    initSentry();
  }
  Sentry.captureException(error, { extra: context });
}
