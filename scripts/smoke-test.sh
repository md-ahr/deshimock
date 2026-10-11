#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${1:-https://deshimock.drawtheme.com}"

echo "Testing health endpoint..."
curl -sf "$BASE_URL/api/health" | grep -q '"status":"ok"'

echo "Testing homepage..."
curl -sf "$BASE_URL" | grep -q "DeshiMock"

echo "Testing privacy page..."
curl -sf "$BASE_URL/privacy" >/dev/null

echo "Testing terms page..."
curl -sf "$BASE_URL/terms" >/dev/null

echo "All smoke tests passed!"
