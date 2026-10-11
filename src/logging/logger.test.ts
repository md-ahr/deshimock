import { afterEach, describe, expect, it, vi } from "vitest";

import { createLogger } from "./logger";

describe("createLogger", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("writes JSON with request metadata", () => {
    const spy = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    const logger = createLogger({ requestId: "req-1", route: "/api/test" });
    logger.info("hello", { tableCount: 2 });

    expect(spy).toHaveBeenCalledOnce();
    const line = spy.mock.calls[0]![0] as string;
    const parsed = JSON.parse(line) as {
      level: string;
      message: string;
      requestId: string;
      route: string;
      tableCount: number;
    };
    expect(parsed.level).toBe("info");
    expect(parsed.message).toBe("hello");
    expect(parsed.requestId).toBe("req-1");
    expect(parsed.route).toBe("/api/test");
    expect(parsed.tableCount).toBe(2);
  });

  it("redacts secrets from messages", () => {
    process.env.GEMINI_API_KEY = "secret-gemini-key";
    const spy = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    const logger = createLogger({ requestId: "r", route: "/api/x" });
    logger.error("failed secret-gemini-key");

    const parsed = JSON.parse(spy.mock.calls[0]![0] as string) as {
      message: string;
    };
    expect(parsed.message).not.toContain("secret-gemini-key");
    delete process.env.GEMINI_API_KEY;
  });

  it("supports warn and error levels", () => {
    const spy = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);
    const logger = createLogger({ requestId: "r", route: "/api/x" });
    logger.warn("w");
    logger.error("e");
    expect(
      (JSON.parse(spy.mock.calls[0]![0] as string) as { level: string }).level,
    ).toBe("warn");
    expect(
      (JSON.parse(spy.mock.calls[1]![0] as string) as { level: string }).level,
    ).toBe("error");
  });
});
