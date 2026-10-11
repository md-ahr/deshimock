import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

function walkTsFiles(dir: string, files: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === ".next") {
        continue;
      }
      walkTsFiles(path, files);
    } else if (
      (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) &&
      !entry.name.endsWith(".test.ts")
    ) {
      files.push(path);
    }
  }
  return files;
}

describe("SQL execution prevention", () => {
  it("no source files import execute_sql", () => {
    const roots = ["src", "app", "components"];
    const offenders: string[] = [];
    for (const root of roots) {
      for (const file of walkTsFiles(root)) {
        const content = readFileSync(file, "utf8");
        if (content.includes("execute_sql")) {
          offenders.push(file);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
