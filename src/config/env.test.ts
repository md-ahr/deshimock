import { describe, expect, it } from "vitest";
import { ConfigError, readServerEnv } from "./env";

const complete = {
  GLM_API_KEY: "server-glm",
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "publishable",
  SUPABASE_SERVICE_ROLE_KEY: "service-role",
};

describe("readServerEnv", () => {
  it("returns the server values when every required name is set", () => {
    expect(readServerEnv(complete)).toMatchObject(complete);
    expect(readServerEnv(complete).GEMINI_API_KEY).toBe("");
  });

  it("names every missing or blank variable and does not include a value", () => {
    expect(() =>
      readServerEnv({
        ...complete,
        GLM_API_KEY: "  ",
        SUPABASE_SERVICE_ROLE_KEY: "",
      }),
    ).toThrow(ConfigError);
    try {
      readServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      });
    } catch (error) {
      expect(error).toBeInstanceOf(ConfigError);
      expect((error as ConfigError).missing).toEqual([
        "GLM_API_KEY",
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "SUPABASE_SERVICE_ROLE_KEY",
      ]);
      expect((error as Error).message).not.toContain("publishable");
      expect((error as Error).message).not.toContain("service-role");
    }
  });

  it("rejects a secret placed on a NEXT_PUBLIC name", () => {
    expect(() =>
      readServerEnv({
        ...complete,
        NEXT_PUBLIC_GLM_API_KEY: "leaked",
      }),
    ).toThrow(ConfigError);
    expect(() =>
      readServerEnv({
        ...complete,
        NEXT_PUBLIC_GEMINI_API_KEY: "leaked",
      }),
    ).toThrow(ConfigError);
    try {
      readServerEnv({
        ...complete,
        NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY: "leaked",
      });
    } catch (error) {
      expect((error as ConfigError).missing).toContain(
        "NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY",
      );
      expect((error as Error).message).not.toContain("leaked");
    }
  });

  it("keeps an optional GEMINI_API_KEY when set", () => {
    expect(
      readServerEnv({ ...complete, GEMINI_API_KEY: " server-gemini " })
        .GEMINI_API_KEY,
    ).toBe("server-gemini");
  });
});
