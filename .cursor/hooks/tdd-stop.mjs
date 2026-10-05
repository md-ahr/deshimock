#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, unlinkSync } from "node:fs";
import path from "node:path";

const MAX_CHARS = 900;
const raw = await new Response(process.stdin).text();

/** @type {{ status?: string, loop_count?: number, conversation_id?: string }} */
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

const skipPath = ".cursor/skip-test-loop";
if (existsSync(skipPath)) {
  unlinkSync(skipPath);
  done();
  process.exit(0);
}

if (input.status !== "completed" || (input.loop_count ?? 0) >= 3) {
  done();
  process.exit(0);
}

const id =
  String(input.conversation_id ?? "default")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 80) || "default";
const statePath = path.join(".cursor", "hooks", "state", `${id}.txt`);
if (!existsSync(statePath)) {
  done();
  process.exit(0);
}

const files = [
  ...new Set(
    readFileSync(statePath, "utf8")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  ),
].slice(0, 20);
rmSync(statePath, { force: true });

const reportPath = path.join(".cursor", "hooks", "state", "report.json");
if (files.length === 0 || !existsSync("node_modules/vitest/vitest.mjs")) {
  done();
  process.exit(0);
}

const result = spawnSync(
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
  { encoding: "utf8", cwd: process.cwd(), timeout: 80_000 },
);

const report = readReport(reportPath);
rmSync(reportPath, { force: true });

const sourceFiles = files.filter(
  (file) => file.startsWith("src/") && !/\.test\.tsx?$/.test(file),
);
if (sourceFiles.length > 0 && (report?.numTotalTests ?? 0) === 0) {
  const n = (input.loop_count ?? 0) + 1;
  done(
    `TDD loop ${n}/3. No related test ran for ${sourceFiles.join(", ")}. Add one failing test beside the module.`,
  );
  process.exit(0);
}

if (result.status === 0) {
  done();
  process.exit(0);
}

const detail = readFailure(report);

const n = (input.loop_count ?? 0) + 1;
done(
  `TDD loop ${n}/3. Fix this test only. Do not restate requirements.\n\n${(detail || "vitest failed.").slice(0, MAX_CHARS)}`,
);

/** @param {string} reportPath */
function readReport(reportPath) {
  if (!existsSync(reportPath)) return null;
  try {
    return JSON.parse(readFileSync(reportPath, "utf8"));
  } catch {
    return null;
  }
}

/** @param {{ testResults?: { name: string, assertionResults?: { status: string, fullName: string, failureMessages?: string[] }[] }[] } | null} data */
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
