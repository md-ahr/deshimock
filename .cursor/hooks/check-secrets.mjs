import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src", "app", "components"];

/** Likely hardcoded secrets (not env var names or UI copy). */
const LINE_PATTERNS = [
  /(?:api[_-]?key|secret[_-]?key)\s*[:=]\s*['"][^'"]{12,}['"]/i,
  /Bearer\s+[A-Za-z0-9._-]{20,}/,
  /\bsk-[A-Za-z0-9]{20,}\b/,
  /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\./,
];

const SAFE_LINE =
  /process\.env|readServerEnv|NEXT_PUBLIC_|\.env\.|example|placeholder|xxx|\*\*\*|secret-ok/i;

function scanFile(path) {
  if (!path.endsWith(".ts") && !path.endsWith(".tsx")) {
    return [];
  }
  if (path.endsWith(".test.ts")) {
    return [];
  }

  const issues = [];
  const lines = readFileSync(path, "utf8").split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes("// secret-ok") || SAFE_LINE.test(line)) {
      continue;
    }
    for (const pattern of LINE_PATTERNS) {
      if (pattern.test(line)) {
        issues.push(`${path}:${i + 1}: ${line.trim()}`);
      }
    }
  }

  return issues;
}

function walk(dir, issues) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      if (name === "node_modules" || name === ".next") {
        continue;
      }
      walk(path, issues);
      continue;
    }
    issues.push(...scanFile(path));
  }
}

const issues = [];
for (const root of ROOTS) {
  walk(root, issues);
}

if (issues.length > 0) {
  process.stderr.write(`${issues.join("\n")}\n`);
  process.exit(1);
}
