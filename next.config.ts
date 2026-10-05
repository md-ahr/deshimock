import type { NextConfig } from "next";

import { securityHeaders } from "./src/config/headers";

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  allowedDevOrigins: ["127.0.0.1"],
  headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(
          process.env.NEXT_PUBLIC_SUPABASE_URL || "https://*.supabase.co",
        ).filter((header) => header.key !== "Content-Security-Policy"),
      },
    ];
  },
};

export default nextConfig;
