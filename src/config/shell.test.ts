import { expect, it } from "vitest";
import { shell } from "./shell";

it("sets the document contract", () => {
  expect(shell).toEqual({ title: "DeshiMock", lang: "en", htmlClass: "dark" });
});
