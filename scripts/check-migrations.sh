#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
MIGRATIONS="$ROOT/supabase/migrations"

DANGEROUS_PATTERNS=(
  "DROP TABLE"
  "DROP COLUMN"
  "ALTER.*NOT NULL"
  "TRUNCATE"
)

warned=0

for file in "$MIGRATIONS"/*.sql; do
  [ -f "$file" ] || continue
  base="$(basename "$file")"
  if ! [[ "$base" =~ ^[0-9]{4}_.+\.sql$ ]]; then
    echo "⚠️  Warning: $base does not match NNNN_description.sql"
    warned=1
  fi
  for pattern in "${DANGEROUS_PATTERNS[@]}"; do
    if grep -Eqi "$pattern" "$file"; then
      echo "⚠️  Warning: $base contains pattern $pattern"
      warned=1
    fi
  done
done

nums=()
for file in "$MIGRATIONS"/*.sql; do
  [ -f "$file" ] || continue
  nums+=("$(basename "$file" | cut -d_ -f1)")
done
IFS=$'\n' sorted=($(sort <<<"${nums[*]}"))
unset IFS
for i in "${!sorted[@]}"; do
  expected=$(printf "%04d" $((i + 1)))
  if [ "${sorted[$i]}" != "$expected" ]; then
    echo "⚠️  Warning: expected migration $expected but found ${sorted[$i]}"
    warned=1
    break
  fi
done

if [ "$warned" -ne 0 ]; then
  echo "Migration check completed with warnings."
  exit 0
fi

echo "Migration check passed."
