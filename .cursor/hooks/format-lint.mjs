#!/usr/bin/env node
/**
 * Format and lint edited files after each edit.
 * Runs prettier and eslint on TypeScript/JavaScript files.
 * Fast: only processes the single edited file.
 */

import { spawnSync } from "node:child_process";
import path from "node:path";

const raw = await new Response(process.stdin).text();

let input = {};
try {
  input = JSON.parse(raw);
} catch {
  process.stdout.write("{}\n");
  process.exit(0);
}

const filePath = input.file_path ?? "";
const relative = path.relative(process.cwd(), filePath);

// Skip if not a formattable file or outside project
const ignored =
  relative.startsWith("..") ||
  path.isAbsolute(relative) ||
  relative.includes(`${path.sep}node_modules${path.sep}`) ||
  relative.startsWith(".next") ||
  relative.startsWith(".open-next") ||
  relative.endsWith(".d.ts");

if (ignored) {
  process.stdout.write("{}\n");
  process.exit(0);
}

// Determine file type
const ext = path.extname(filePath).toLowerCase();
const isTypeScript = [".ts", ".tsx", ".mts", ".cts"].includes(ext);
const isJavaScript = [".js", ".jsx", ".mjs", ".cjs"].includes(ext);
const isFormattable = [
  ".ts", ".tsx", ".js", ".jsx", ".mts", ".cts", ".mjs", ".cjs",
  ".json", ".css", ".md", ".yml", ".yaml"
].includes(ext);

const messages = [];

// Run prettier on formattable files
if (isFormattable) {
  const prettierResult = spawnSync(
    "pnpm",
    ["exec", "prettier", "--write", "--log-level", "error", filePath],
    { encoding: "utf8", cwd: process.cwd(), timeout: 10_000 }
  );
  
  if (prettierResult.status !== 0 && prettierResult.stderr) {
    const error = prettierResult.stderr.trim().split("\n")[0];
    if (error && !error.includes("No matching files")) {
      messages.push(`Prettier: ${error}`);
    }
  }
}

// Run eslint on JS/TS files
if (isTypeScript || isJavaScript) {
  const eslintResult = spawnSync(
    "pnpm",
    ["exec", "eslint", "--fix", "--max-warnings", "0", "--format", "compact", filePath],
    { encoding: "utf8", cwd: process.cwd(), timeout: 15_000 }
  );
  
  if (eslintResult.status !== 0) {
    // Extract first error line
    const output = (eslintResult.stdout || eslintResult.stderr || "").trim();
    const errorLine = output.split("\n").find(line => 
      line.includes(": line ") || line.includes("error") || line.includes("warning")
    );
    if (errorLine) {
      messages.push(`ESLint: ${errorLine.slice(0, 200)}`);
    }
  }
}

// Output result
if (messages.length > 0) {
  process.stdout.write(JSON.stringify({ 
    message: messages.join("\n") 
  }) + "\n");
} else {
  process.stdout.write("{}\n");
}
