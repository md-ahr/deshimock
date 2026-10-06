import { expect, it } from "vitest";

import { historyBackLink } from "./history-back";

it("sends the history detail back control to the history list", () => {
  expect(historyBackLink()).toEqual({ href: "/history", label: "Back" });
});
