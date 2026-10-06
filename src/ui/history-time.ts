import "temporal-polyfill/global";
import "temporal-polyfill/types/global";

export function formatHistoryTime(
  createdAt: string,
  options: { locales: Intl.LocalesArgument; timeZone: string },
): string {
  return Temporal.Instant.from(createdAt)
    .toZonedDateTimeISO(options.timeZone)
    .toLocaleString(options.locales, {
      dateStyle: "medium",
      timeStyle: "short",
    });
}
