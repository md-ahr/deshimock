import type { NextConfig } from "next";

import { securityHeaders } from "./src/config/headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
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
