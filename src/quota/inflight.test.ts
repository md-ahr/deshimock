import { expect, it } from "vitest";
import { createInflight } from "./inflight";

it("blocks a second start until finish", () => {
  const gate = createInflight();
  const first = gate.tryStart("user-1");
  expect(first).not.toBeNull();
  expect(gate.tryStart("user-1")).toBeNull();
  const other = gate.tryStart("user-2");
  expect(other).not.toBeNull();
  gate.finish("user-1", first!);
  expect(gate.tryStart("user-1")).not.toBeNull();
});

it("releases one lease without clearing a newer run", () => {
  const gate = createInflight();
  const first = gate.tryStart("user-1");
  expect(first).not.toBeNull();
  gate.finish("user-1", first!);
  const second = gate.tryStart("user-1");
  expect(second).not.toBeNull();
  gate.finish("user-1", first!);
  expect(gate.tryStart("user-1")).toBeNull();
});
