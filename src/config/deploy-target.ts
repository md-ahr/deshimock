import type { EnvSource } from "./env";

export function isCloudflareDeploy(source: EnvSource = process.env): boolean {
  return (source.DESHIMOCK_DEPLOY_TARGET ?? "").trim() === "cloudflare";
}
