#!/usr/bin/env node
/**
 * Block reading or editing secret files.
 * Protects .env*, .dev.vars*, and other sensitive files.
 */

const raw = await new Response(process.stdin).text();
const operation = process.argv[2] || 'unknown';

let input = {};
try {
  input = JSON.parse(raw);
} catch {
  process.stdout.write('{"decision": "approve"}\n');
  process.exit(0);
}

const filePath = input.file_path ?? '';

// Secret file patterns
const SECRET_PATTERNS = [
  /^\.env(?:\.[^/]+)?$/i,           // .env, .env.local, .env.production
  /^\.dev\.vars(?:\.[^/]+)?$/i,     // .dev.vars, .dev.vars.example
  /\.pem$/i,                         // Private keys
  /\.key$/i,                         // Key files
  /secrets?\.(json|ya?ml|toml)$/i,  // secrets.json, secrets.yaml
  /credentials?\.(json|ya?ml)$/i,   // credentials.json
];

// Allow reading example files
const ALLOWED_PATTERNS = [
  /\.example$/i,
  /\.sample$/i,
  /\.template$/i,
];

const fileName = filePath.split('/').pop() || '';

// Check if it's an allowed pattern
const isAllowed = ALLOWED_PATTERNS.some(p => p.test(fileName));
if (isAllowed) {
  process.stdout.write('{"decision": "approve"}\n');
  process.exit(0);
}

// Check if it matches a secret pattern
const isSecret = SECRET_PATTERNS.some(p => p.test(fileName));
if (isSecret) {
  const reason = `Blocked ${operation} on secrets file: ${fileName}. Use .env.example for documentation.`;
  process.stdout.write(`{"decision": "reject", "reason": ${JSON.stringify(reason)}}\n`);
  process.exit(0);
}

process.stdout.write('{"decision": "approve"}\n');
