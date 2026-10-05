#!/usr/bin/env node
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

const raw = await new Response(process.stdin).text();

/** @type {{ file_path?: string, conversation_id?: string }} */
let input = {};
try {
  input = JSON.parse(raw);
} catch {
  process.stdout.write("{}\n");
  process.exit(0);
}

const filePath = input.file_path ?? "";
const relative = path.relative(process.cwd(), filePath);
const ignored =
  relative.startsWith("..") ||
  path.isAbsolute(relative) ||
  relative.includes(`${path.sep}node_modules${path.sep}`) ||
  relative.startsWith(".next") ||
  relative.startsWith(".cursor") ||
  relative.endsWith(".d.ts") ||
  !/\.tsx?$/.test(relative);

if (ignored) {
  process.stdout.write("{}\n");
  process.exit(0);
}

const id = String(input.conversation_id ?? "default").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80) || "default";
const dir = path.join(".cursor", "hooks", "state");
await mkdir(dir, { recursive: true });
await appendFile(path.join(dir, `${id}.txt`), `${relative}\n`);
process.stdout.write("{}\n");
