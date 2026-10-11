import { describe, expect, it } from "vitest";

import { createSlidingWindowLimiter } from "./rate-limit";

describe("createSlidingWindowLimiter", () => {
  it("allows requests under the limit", () => {
    const limiter = createSlidingWindowLimiter({
      windowMs: 60_000,
      maxRequests: 3,
    });
    expect(limiter.check("ip").allowed).toBe(true);
    expect(limiter.check("ip").allowed).toBe(true);
    expect(limiter.check("ip").allowed).toBe(true);
  });

  it("blocks requests over the limit", () => {
    const limiter = createSlidingWindowLimiter({
      windowMs: 60_000,
      maxRequests: 2,
    });
    limiter.check("ip");
    limiter.check("ip");
    const blocked = limiter.check("ip");
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("slides the window forward", () => {
    const limiter = createSlidingWindowLimiter({
      windowMs: 100,
      maxRequests: 1,
    });
    limiter.check("ip");
    expect(limiter.check("ip").allowed).toBe(false);
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        expect(limiter.check("ip").allowed).toBe(true);
        resolve();
      }, 120);
    });
  });
});
