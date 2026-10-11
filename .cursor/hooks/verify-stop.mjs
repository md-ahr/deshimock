#!/usr/bin/env node
/**
 * Pre-completion verification hook.
 * Runs typecheck and related tests before the agent finishes.
 * Surfaces failures back to the agent for fixing.
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, unlinkSync, mkdirSync } from "node:fs";
import path from "node:path";

const MAX_CHARS = 1200;
const raw = await new Response(process.stdin).text();

let input = {};
try {
  input = JSON.parse(raw);
} catch {
  process.stdout.write("{}\n");
  process.exit(0);
}

function done(followup) {
  if (!followup) {
    process.stdout.write("{}\n");
    return;
  }
  process.stdout.write(`${JSON.stringify({ followup_message: followup })}\n`);
}

// Skip file allows bypassing for docs/config only changes
const skipPath = ".cursor/skip-test-loop";
if (existsSync(skipPath)) {
  unlinkSync(skipPath);
  done();
  process.exit(0);
}

// Only run on completion, with loop limit
if (input.status !== "completed" || (input.loop_count ?? 0) >= 3) {
  done();
  process.exit(0);
}

const loopNum = (input.loop_count ?? 0) + 1;
const errors = [];

// 1. Run typecheck
const typecheckResult = spawnSync(
  "pnpm",
  ["typecheck"],
  { encoding: "utf8", cwd: process.cwd(), timeout: 60_000 }
);

if (typecheckResult.status !== 0) {
  const output = (typecheckResult.stdout || typecheckResult.stderr || "").trim();
  // Extract first few TypeScript errors
  const tsErrors = output
    .split("\n")
    .filter(line => line.includes("error TS") || line.match(/\.tsx?:\d+:\d+/))
    .slice(0, 5)
    .join("\n");
  
  if (tsErrors) {
    errors.push(`TypeScript errors:\n${tsErrors}`);
  } else {
    errors.push("TypeScript check failed");
  }
}

// 2. Run related tests if we have edited files
const id = String(input.conversation_id ?? "default")
  .replace(/[^a-zA-Z0-9_-]/g, "")
  .slice(0, 80) || "default";
const statePath = path.join(".cursor", "hooks", "state", `${id}.txt`);

if (existsSync(statePath)) {
  const files = [
    ...new Set(
      readFileSync(statePath, "utf8")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    ),
  ].slice(0, 20);
  rmSync(statePath, { force: true });

  if (files.length > 0 && existsSync("node_modules/vitest/vitest.mjs")) {
    const reportPath = path.join(".cursor", "hooks", "state", "report.json");
    mkdirSync(path.dirname(reportPath), { recursive: true });
    
    const testResult = spawnSync(
      process.execPath,
      [
        "node_modules/vitest/vitest.mjs",
        "related",
        "--run",
        "--bail=1",
        "--reporter=json",
        "--outputFile",
        reportPath,
        ...files,
      ],
      { encoding: "utf8", cwd: process.cwd(), timeout: 80_000 }
    );

    const report = readReport(reportPath);
    rmSync(reportPath, { force: true });

    // Check if source files lack tests
    const sourceFiles = files.filter(
      (file) => file.startsWith("src/") && !/\.test\.tsx?$/.test(file)
    );
    if (sourceFiles.length > 0 && (report?.numTotalTests ?? 0) === 0) {
      errors.push(`No related tests for: ${sourceFiles.join(", ")}. Add a test file.`);
    }

    // Check for test failures
    if (testResult.status !== 0) {
      const failure = readFailure(report);
      if (failure) {
        errors.push(`Test failed:\n${failure}`);
      } else {
        errors.push("Tests failed");
      }
    }
  }
}

// Report errors or complete
if (errors.length > 0) {
  const message = `Verification loop ${loopNum}/3. Fix these issues:\n\n${errors.join("\n\n")}`.slice(0, MAX_CHARS);
  done(message);
} else {
  done();
}

function readReport(reportPath) {
  if (!existsSync(reportPath)) return null;
  try {
    return JSON.parse(readFileSync(reportPath, "utf8"));
  } catch {
    return null;
  }
}

function readFailure(data) {
  if (!data) return "";
  try {
    for (const file of data.testResults ?? []) {
      for (const test of file.assertionResults ?? []) {
        if (test.status !== "failed") continue;
        const message = String((test.failureMessages ?? [])[0] ?? "")
          .split("\n")[0]
          .replace(/\s+\/\/ Object\.is equality$/, "");
        const name = path.relative(process.cwd(), file.name);
        return `${name} > ${test.fullName}\n${message}`;
      }
    }
  } catch {
    return "";
  }
  return "";
}
