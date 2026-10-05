import { expect, it } from "vitest";
import { copy } from "../config/copy";
import { workbenchState } from "./workbench-state";

it("disables Generate on an empty schema and hides downloads", () => {
  expect(workbenchState({ schema: "  ", rows: 20, phase: "idle" })).toEqual({
    generateDisabled: true,
    message: null,
    showDownloads: false,
  });
  expect(
    workbenchState({ schema: "", rows: 20, phase: "idle" }).generateDisabled,
  ).toBe(true);
  expect(copy.emptyPreview).toBe("Generated tables show up here.");
});
