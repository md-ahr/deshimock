import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Cloudflare builds disable Cache Components (see next.config.ts). No R2/D1/DO cache bindings required.
export default defineCloudflareConfig();
