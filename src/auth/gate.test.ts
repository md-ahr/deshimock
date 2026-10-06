import { expect, it } from "vitest";
import { gateDecision } from "./gate";

it("sends an unsigned user to login and a signed-in user away from it", () => {
  expect(gateDecision({ pathname: "/", hasSession: false })).toEqual({
    type: "next",
  });
  expect(gateDecision({ pathname: "/", hasSession: true })).toEqual({
    type: "next",
  });
  expect(gateDecision({ pathname: "/generate", hasSession: false })).toEqual({
    type: "redirect",
    pathname: "/login",
  });
  expect(gateDecision({ pathname: "/generate", hasSession: true })).toEqual({
    type: "next",
  });
  expect(gateDecision({ pathname: "/login", hasSession: true })).toEqual({
    type: "redirect",
    pathname: "/generate",
  });
  expect(gateDecision({ pathname: "/login", hasSession: false })).toEqual({
    type: "next",
  });
  expect(gateDecision({ pathname: "/signup", hasSession: false })).toEqual({
    type: "next",
  });
  expect(
    gateDecision({ pathname: "/api/generate", hasSession: false }),
  ).toEqual({ type: "next" });
  expect(gateDecision({ pathname: "/history", hasSession: true })).toEqual({
    type: "next",
  });
  expect(
    gateDecision({ pathname: "/forgot-password", hasSession: false }),
  ).toEqual({ type: "next" });
  expect(
    gateDecision({ pathname: "/forgot-password", hasSession: true }),
  ).toEqual({ type: "redirect", pathname: "/generate" });
  expect(
    gateDecision({ pathname: "/auth/confirm", hasSession: false }),
  ).toEqual({ type: "next" });
  expect(gateDecision({ pathname: "/auth/confirm", hasSession: true })).toEqual(
    {
      type: "next",
    },
  );
  expect(
    gateDecision({ pathname: "/reset-password", hasSession: false }),
  ).toEqual({ type: "redirect", pathname: "/login" });
  expect(
    gateDecision({ pathname: "/reset-password", hasSession: true }),
  ).toEqual({ type: "next" });
  expect(
    gateDecision({ pathname: "/no-such-page", hasSession: false }),
  ).toEqual({ type: "next" });
  expect(
    gateDecision({ pathname: "/history/missing", hasSession: false }),
  ).toEqual({ type: "redirect", pathname: "/login" });
});
