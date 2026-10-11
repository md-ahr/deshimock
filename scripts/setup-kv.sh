#!/usr/bin/env bash
# Creates Cloudflare KV namespaces for semantic cache (run once per account).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

WRANGLER="./node_modules/.bin/wrangler"

echo "Creating production SEMANTIC_CACHE namespace..."
"$WRANGLER" kv namespace create SEMANTIC_CACHE

echo "Creating preview SEMANTIC_CACHE namespace..."
"$WRANGLER" kv namespace create SEMANTIC_CACHE --preview

echo "Copy the id and preview_id values into wrangler.jsonc kv_namespaces."
