import { expect, it, vi } from "vitest";

import { createRunGate, usesDbInflight } from "./run-gate";

function adminRpc(handlers: Record<string, () => Promise<unknown>>) {
  return {
    rpc: vi.fn(async (name: string) => {
      const handler = handlers[name];
      if (!handler) {
        return { data: null, error: { code: "PGRST202", message: name } };
      }
      return { data: await handler(), error: null };
    }),
  };
}

it("keeps anonymous guest keys on the in-memory gate", async () => {
  expect(usesDbInflight("guest:550e8400-e29b-41d4-a716-446655440000")).toBe(
    false,
  );
  const admin = adminRpc({
    try_acquire_generation_inflight: async () => {
      throw new Error("guest runs must not hit Postgres inflight");
    },
  });
  const gate = createRunGate(admin as never);
  const lease = await gate.tryStart(
    "guest:550e8400-e29b-41d4-a716-446655440000",
  );
  expect(lease?.backend).toBe("memory");
});

it("uses the database lease when acquisition succeeds", async () => {
  let held = false;
  const admin = adminRpc({
    try_acquire_generation_inflight: async () => {
      if (held) {
        return false;
      }
      held = true;
      return true;
    },
    release_generation_inflight: async () => {
      held = false;
      return null;
    },
  });
  const gate = createRunGate(admin as never);
  const lease = await gate.tryStart("user-1");
  expect(lease?.backend).toBe("db");
  expect(await gate.tryStart("user-1")).toBeNull();
  await gate.finish("user-1", lease!);
  const again = await gate.tryStart("user-1");
  expect(again?.backend).toBe("db");
});

it("falls back to memory when concurrency RPCs are missing", async () => {
  const gate = createRunGate(adminRpc({}) as never);
  const first = await gate.tryStart("user-1");
  expect(first?.backend).toBe("memory");
  expect(await gate.tryStart("user-1")).toBeNull();
  await gate.finish("user-1", first!);
  expect(await gate.tryStart("user-1")).not.toBeNull();
});
