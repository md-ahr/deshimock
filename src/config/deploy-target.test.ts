import { expect, it } from "vitest";

import { isCloudflareDeploy } from "./deploy-target";

it("detects Cloudflare OpenNext builds", () => {
  expect(isCloudflareDeploy({})).toBe(false);
  expect(isCloudflareDeploy({ DESHIMOCK_DEPLOY_TARGET: "cloudflare" })).toBe(
    true,
  );
});
