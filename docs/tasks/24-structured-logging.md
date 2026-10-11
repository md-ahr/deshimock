# Task 24: Structured Logging

## Status

✅ **Done**

## Goal

Implement JSON structured logging for all API routes.

## Context & Relevant Files

- `src/config/redact.ts` - Existing redaction
- `docs/PRODUCTION_PLAN.md` - Phase 4.4
- `app/api/` - Route handlers

## Dependencies

- Task 23 (cost tracking) should be complete

## Step-by-Step Scope

1. Create `src/logging/logger.ts`:
   ```typescript
   import { redact } from '@/config/redact';
   
   type LogLevel = 'debug' | 'info' | 'warn' | 'error';
   
   interface LogEntry {
     timestamp: string;
     level: LogLevel;
     message: string;
     requestId?: string;
     userId?: string;
     route?: string;
     durationMs?: number;
     [key: string]: unknown;
   }
   
   export function createLogger(context: {
     requestId: string;
     route: string;
     userId?: string;
   }) {
     const secrets = [
       process.env.GEMINI_API_KEY,
       process.env.SUPABASE_SERVICE_ROLE_KEY,
       process.env.TURNSTILE_SECRET_KEY,
     ].filter(Boolean) as string[];
     
     return {
       log(level: LogLevel, message: string, data?: Record<string, unknown>) {
         const entry: LogEntry = {
           timestamp: new Date().toISOString(),
           level,
           message: redact(message, secrets),
           requestId: context.requestId,
           route: context.route,
           userId: context.userId,
           ...data,
         };
         
         console.log(JSON.stringify(entry));
       },
       
       info: (msg: string, data?: Record<string, unknown>) => 
         this.log('info', msg, data),
       warn: (msg: string, data?: Record<string, unknown>) => 
         this.log('warn', msg, data),
       error: (msg: string, data?: Record<string, unknown>) => 
         this.log('error', msg, data),
     };
   }
   ```

2. Create `src/logging/request-id.ts`:
   ```typescript
   export function generateRequestId(): string {
     return crypto.randomUUID();
   }
   ```

3. Update `app/api/generate/route.ts`:
   - Create logger at start
   - Log request/response
   - Include duration

4. Write tests in `src/logging/logger.test.ts`:
   - Test JSON output format
   - Test redaction works
   - Test all log levels

## Explicitly Out of Scope

- Do NOT add log aggregation
- Do NOT add trace IDs
- Do NOT modify client logging

## Acceptance Criteria

- [ ] All API routes use structured logger
- [ ] Logs are JSON format
- [ ] Secrets redacted from all logs
- [ ] Request ID in all log entries

## Verification Commands

```bash
pnpm test -- src/logging/
pnpm typecheck
pnpm lint
```

## Agent Prompt

```
Complete task 24-structured-logging from docs/tasks/.

Goal: Implement JSON structured logging.

Create:
1. src/logging/logger.ts - structured logger
2. src/logging/request-id.ts - UUID generation
3. Update app/api/generate/route.ts - add logging

Log format:
{
  timestamp, level, message, requestId, userId, route, durationMs
}

All logs must use redact() for secrets.

Follow deshimock-tdd: write tests first.
```
