import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

import { cloudflareCacheAliases } from "./src/config/cloudflare-cache-aliases";
import { isCloudflareDeploy } from "./src/config/deploy-target";
import { securityHeaders } from "./src/config/headers";

const cloudflare = isCloudflareDeploy();

const nextConfig: NextConfig = {
  cacheComponents: !cloudflare,
  partialPrefetching: !cloudflare,
  ...(cloudflare
    ? { turbopack: { resolveAlias: cloudflareCacheAliases() } }
    : {}),
  reactCompiler: true,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(
          process.env.NEXT_PUBLIC_SUPABASE_URL || "https://*.supabase.co",
          { dev: process.env.NODE_ENV === "development" },
        ),
      },
    ];
  },
};

export default nextConfig;

initOpenNextCloudflareForDev();
