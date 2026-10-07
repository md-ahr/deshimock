import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import packageJson from "../../package.json" with { type: "json" };

it("ships OpenNext Cloudflare deploy scripts and wrangler config", () => {
  expect(packageJson.scripts).toMatchObject({
    build: "next build",
    "build:cloudflare": expect.stringContaining(
      "DESHIMOCK_DEPLOY_TARGET=cloudflare",
    ),
    preview: expect.stringContaining("opennextjs-cloudflare"),
    deploy: expect.stringContaining("opennextjs-cloudflare deploy"),
  });

  const wrangler = readFileSync("wrangler.jsonc", "utf8");
  expect(wrangler).toContain('"main": ".open-next/worker.js"');
  expect(wrangler).toContain("nodejs_compat");
  expect(wrangler).toContain("deshimock");
  expect(wrangler).not.toContain("NEXT_TAG_CACHE_D1");

  const nextConfig = readFileSync("next.config.ts", "utf8");
  expect(nextConfig).toContain("initOpenNextCloudflareForDev");

  expect(readFileSync("public/_headers", "utf8")).toContain("/_next/static/*");
});
