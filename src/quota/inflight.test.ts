import { expect, it } from "vitest";
import { createInflight } from "./inflight";

it("blocks a second start until finish", () => {
  const gate = createInflight();
  expect(gate.tryStart("user-1")).toBe(true);
  expect(gate.tryStart("user-1")).toBe(false);
  expect(gate.tryStart("user-2")).toBe(true);
  gate.finish("user-1");
  expect(gate.tryStart("user-1")).toBe(true);
});
