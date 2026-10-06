import { expect, it } from "vitest";

import { formatHistoryTime } from "./history-time";

it("formats a history instant in the given locale and time zone", () => {
  const instant = "2026-10-06T04:58:00.000Z";

  expect(
    formatHistoryTime(instant, {
      locales: "en-US",
      timeZone: "Asia/Dhaka",
    }),
  ).toBe("Oct 6, 2026, 10:58 AM");
  expect(
    formatHistoryTime(instant, {
      locales: "en-GB",
      timeZone: "Europe/London",
    }),
  ).toBe("6 Oct 2026, 05:58");
});
