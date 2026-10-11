import { PostHog } from "posthog-node";

import { type AnalyticsEvent } from "./events";

let client: PostHog | null = null;

function posthogServer(): PostHog | null {
  const key = (process.env.POSTHOG_API_KEY ?? "").trim();
  if (key.length === 0) {
    return null;
  }
  if (!client) {
    const host = (
      process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com"
    ).trim();
    client = new PostHog(key, { host, flushAt: 1, flushInterval: 0 });
  }
  return client;
}

export async function trackServerEvent(
  distinctId: string,
  event: AnalyticsEvent,
  properties?: Record<string, unknown>,
): Promise<void> {
  const ph = posthogServer();
  if (!ph) {
    return;
  }
  ph.capture({ distinctId, event, properties });
  await ph.shutdown();
  client = null;
}
