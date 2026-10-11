---
name: deshimock-debug
description: Investigate production bugs in DeshiMock. Use when debugging errors, performance issues, or unexpected behavior.
---

# Investigate a Production Bug

This skill guides systematic debugging of production issues.

## Triage

### 1. Gather Information

- **What:** Exact error message or unexpected behavior
- **When:** Timestamp, timezone (Asia/Dhaka)
- **Who:** User ID (if available), quota state
- **Where:** URL, API endpoint, client/server
- **Frequency:** One-off or recurring

### 2. Check Error Tracking

If Sentry configured:
- Find the error in Sentry dashboard
- Note: breadcrumbs, stack trace, tags

### 3. Check Logs

```bash
# Stream live logs
pnpm exec wrangler tail

# Filter by path
pnpm exec wrangler tail --format=json | jq 'select(.request.path=="/api/generate")'

# Filter by status
pnpm exec wrangler tail --format=json | jq 'select(.response.status >= 500)'
```

## Common Issues

### 502 Bad Gateway

**Symptoms:** User sees "Something went wrong" after generation

**Causes:**
1. LLM API timeout (>30s)
2. LLM quota exceeded
3. Invalid LLM response

**Debug:**
```bash
# Check LLM errors in logs
pnpm exec wrangler tail --format=json | jq 'select(.message | contains("model"))'
```

**Fixes:**
- Check LLM provider status page
- Verify API key is valid
- Check quota in provider dashboard

### 429 Too Many Requests

**Symptoms:** User sees quota exceeded message

**Causes:**
1. User hit daily limit (50 free / 500 paid)
2. Rate limit triggered (10 req/min)
3. Global quota exhausted (legacy issue)

**Debug:**
```typescript
// Check user's history count
const count = await supabase
  .from('generation_history')
  .select('created_at')
  .eq('user_id', userId)
  .gte('created_at', startOfDhakaDayISO);
```

**Fixes:**
- Wait for quota reset (midnight Dhaka)
- Upgrade user tier
- Check rate limit config

### Invalid JSON from LLM

**Symptoms:** Generation fails with parse error

**Causes:**
1. LLM returned markdown instead of JSON
2. LLM included explanation text
3. Token limit truncated response

**Debug:**
```typescript
// In local test
const response = await generateTable({ ... });
console.log('Raw response:', response);
// Should be pure JSON, no markdown fences
```

**Fixes:**
- Ensure `responseMimeType: 'application/json'`
- Reduce row count for large tables
- Check model parameter settings

### BD Data Validation Failures

**Symptoms:** Wrong data in output (Western names, invalid phones)

**Causes:**
1. LLM generated invalid data
2. Repair function missed edge case
3. Semantic classification wrong

**Debug:**
```bash
# Run locale tests
pnpm test -- src/locale/bd.test.ts

# Check repair function
const repaired = repairColumn(column, 'John Smith');
// Should not be 'John Smith'
```

**Fixes:**
- Add pattern to repair function
- Update heuristic classification
- Add test case

### Foreign Key Errors

**Symptoms:** Orphaned rows, FK violations on import

**Causes:**
1. Table ordering wrong
2. Parent row missing
3. FK assignment logic error

**Debug:**
```bash
pnpm test -- src/relations/keys.test.ts
```

**Fixes:**
- Check `orderTables()` for cycles
- Verify parent tables have rows
- Check FK assignment in `assignKeys()`

## Debugging Workflow

### 1. Reproduce Locally

```bash
# Get the schema that caused the issue
# (Ask user or check logs)

# Create test case
pnpm test -- src/generate/run.test.ts -t "reproduces issue"
```

### 2. Add Failing Test

```typescript
it('handles edge case schema', async () => {
  const schema = `CREATE TABLE ...`; // The problematic schema
  const result = await generateRun({
    source: schema,
    rowsPerTable: 20,
    callModel: mockModel,
  });
  expect(result.rows).toBeDefined();
});
```

### 3. Fix and Verify

```bash
# Run test until green
pnpm test -- src/generate/run.test.ts

# Run full suite
pnpm test
```

### 4. Deploy Fix

Follow `deshimock-deploy` skill.

## Monitoring Checklist

After fix deployed:

- [ ] Error rate decreased
- [ ] No new errors in Sentry
- [ ] Logs show successful requests
- [ ] User confirms issue resolved

## Escalation

If unable to resolve:

1. Document findings in issue tracker
2. Note: reproduction steps, logs, attempted fixes
3. Tag as P0/P1 for priority
4. Notify operator if user-facing
