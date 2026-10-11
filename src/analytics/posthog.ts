import posthog from "posthog-js";

let initialized = false;

export function initPostHog(): void {
  if (typeof window === "undefined" || initialized) {
    return;
  }
  const key = (process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "").trim();
  if (key.length === 0) {
    return;
  }
  const host = (
    process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com"
  ).trim();
  posthog.init(key, {
    api_host: host,
    capture_pageview: false,
    persistence: "localStorage",
  });
  initialized = true;
}

export function trackEvent(
  event: string,
  properties?: Record<string, unknown>,
): void {
  if (typeof window === "undefined") {
    return;
  }
  const key = (process.env.NEXT_PUBLIC_POSTHOG_KEY ?? "").trim();
  if (key.length === 0) {
    return;
  }
  if (!initialized) {
    initPostHog();
  }
  posthog.capture(event, properties);
}
