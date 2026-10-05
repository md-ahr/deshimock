import { describe, expect, it } from "vitest";

import { supabaseHttpUrl } from "./supabase-url";

describe("supabaseHttpUrl", () => {
  it("rejects a postgres connection string", () => {
    expect(
      supabaseHttpUrl(
        "postgresql://postgres:secret@db.example.supabase.co:5432/postgres",
      ),
    ).toBeNull();
  });

  it("returns the origin of an https project URL", () => {
    expect(supabaseHttpUrl("https://example.supabase.co")).toBe(
      "https://example.supabase.co",
    );
  });
});
