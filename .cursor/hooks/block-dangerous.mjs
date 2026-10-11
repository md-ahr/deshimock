#!/usr/bin/env node
/**
 * Block dangerous shell commands.
 * Prevents accidental secret exposure, destructive operations, and unsafe network calls.
 */

const raw = await new Response(process.stdin).text();

let input = {};
try {
  input = JSON.parse(raw);
} catch {
  process.stdout.write('{"decision": "approve"}\n');
  process.exit(0);
}

const command = input.command ?? '';

// Dangerous command patterns
const DANGEROUS_PATTERNS = [
  // Secret exposure
  { pattern: /cat\s+\.env/i, reason: 'Reading .env files directly exposes secrets' },
  { pattern: /cat\s+\.dev\.vars/i, reason: 'Reading .dev.vars files directly exposes secrets' },
  { pattern: /echo\s+\$\{?\w*(?:KEY|SECRET|TOKEN|PASSWORD)/i, reason: 'Echoing environment secrets' },
  { pattern: /printenv\s+(?:.*KEY|.*SECRET|.*TOKEN)/i, reason: 'Printing secret environment variables' },
  { pattern: /env\s*\|\s*grep\s+(?:KEY|SECRET|TOKEN)/i, reason: 'Grepping for secrets in environment' },
  
  // Destructive operations
  { pattern: /rm\s+-rf\s+[\/~]/i, reason: 'Recursive delete on root or home directory' },
  { pattern: /rm\s+-rf\s+\.\s*$/i, reason: 'Recursive delete on current directory' },
  { pattern: />\s*\/dev\/sd[a-z]/i, reason: 'Writing directly to block device' },
  { pattern: /dd\s+.*of=\/dev\/sd/i, reason: 'Writing directly to block device' },
  { pattern: /mkfs/i, reason: 'Formatting filesystem' },
  
  // Network security
  { pattern: /curl\s+.*\|\s*sh/i, reason: 'Piping curl to shell is unsafe' },
  { pattern: /curl\s+.*\|\s*bash/i, reason: 'Piping curl to shell is unsafe' },
  { pattern: /wget\s+.*\|\s*sh/i, reason: 'Piping wget to shell is unsafe' },
  
  // Database destruction
  { pattern: /DROP\s+DATABASE/i, reason: 'Dropping database' },
  { pattern: /DROP\s+SCHEMA/i, reason: 'Dropping schema' },
  { pattern: /TRUNCATE\s+TABLE/i, reason: 'Truncating table' },
  
  // Git history rewriting
  { pattern: /git\s+push\s+.*--force/i, reason: 'Force pushing rewrites history' },
  { pattern: /git\s+push\s+-f\b/i, reason: 'Force pushing rewrites history' },
  { pattern: /git\s+reset\s+--hard\s+origin/i, reason: 'Hard reset loses local changes' },
];

for (const { pattern, reason } of DANGEROUS_PATTERNS) {
  if (pattern.test(command)) {
    process.stdout.write(`{"decision": "reject", "reason": ${JSON.stringify(reason)}}\n`);
    process.exit(0);
  }
}

process.stdout.write('{"decision": "approve"}\n');
