# Task 27: Migration Safety Workflow

## Status

✅ **Done**

## Goal

Document migration workflow and add safety checks in CI.

## Context & Relevant Files

- `supabase/migrations/` - Migration files
- `.cursor/skills/deshimock-migration/SKILL.md` - Migration skill
- `docs/PRODUCTION_PLAN.md` - Phase 5.3

## Dependencies

- Task 26 (preview deploys) should be complete

## Step-by-Step Scope

1. Create `supabase/migrations/README.md`:
   ```markdown
   # Database Migrations
   
   ## Creating a Migration
   
   1. Create file: `NNNN_description.sql`
   2. Use sequential numbering
   3. Include rollback in comments
   4. Test locally first
   
   ## Applying Migrations
   
   Migrations are applied by operators, not agents.
   
   ```bash
   # Via Supabase MCP
   apply_migration path: supabase/migrations/NNNN_description.sql
   ```
   
   ## Safety Rules
   
   - Never DROP without backup verification
   - Use IF EXISTS / IF NOT EXISTS
   - Add columns as NULLABLE first
   - Backfill data before adding NOT NULL
   ```

2. Create `scripts/check-migrations.sh`:
   ```bash
   #!/bin/bash
   
   # Check for dangerous patterns in migrations
   DANGEROUS_PATTERNS=(
     "DROP TABLE"
     "DROP COLUMN"
     "ALTER.*NOT NULL"
     "TRUNCATE"
   )
   
   for file in supabase/migrations/*.sql; do
     for pattern in "${DANGEROUS_PATTERNS[@]}"; do
       if grep -qi "$pattern" "$file"; then
         echo "⚠️  Warning: $file contains $pattern"
       fi
     done
   done
   ```

3. Update `.github/workflows/ci.yml`:
   - Add migration check step
   - Warn on dangerous patterns
   - Verify sequential numbering

4. Create rollback templates for existing migrations:
   ```sql
   -- Rollback for 0005_user_quota.sql
   -- ALTER TABLE users DROP COLUMN quota_tier;
   ```

## Explicitly Out of Scope

- Do NOT implement automatic rollbacks
- Do NOT add migration testing framework
- Do NOT automate migration application

## Acceptance Criteria

- [ ] Migration README documents workflow
- [ ] CI warns on dangerous patterns
- [ ] Rollback instructions in each migration
- [ ] Sequential numbering enforced

## Verification Commands

```bash
./scripts/check-migrations.sh
# Verify CI warnings on PR with migration
```

## Agent Prompt

```
Complete task 27-migration-workflow from docs/tasks/.

Goal: Document migration workflow and add CI safety checks.

Create:
1. supabase/migrations/README.md - workflow docs
2. scripts/check-migrations.sh - pattern scanner
3. Update .github/workflows/ci.yml - add migration check
4. Add rollback comments to existing migrations

Warn on:
- DROP TABLE/COLUMN
- ALTER NOT NULL (without default)
- TRUNCATE

Follow deshimock-migration skill.
```
