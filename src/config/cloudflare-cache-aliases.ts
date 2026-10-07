export function cloudflareCacheAliases(): Record<string, string> {
  return {
    "@/src/ui/marketing-session.cached":
      "./src/ui/marketing-session.cloudflare.ts",
    "@/src/ui/profile.cache": "./src/ui/profile.cloudflare.ts",
    "@/src/ui/history.cache": "./src/ui/history.cloudflare.ts",
  };
}
