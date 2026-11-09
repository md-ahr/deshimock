# Database Migrations

## Creating a Migration

1. Create file: `NNNN_description.sql`
2. Use sequential numbering
3. Include rollback in comments
4. Test locally first

## Auth email templates

Branded HTML is generated from `src/auth/email-templates.ts`. `supabase/config.toml` points local Auth at `supabase/templates/`. Run `pnpm sync:auth-emails` (with `SUPABASE_ACCESS_TOKEN`) to update the hosted DeshiMock project.

## Applying Migrations

Migrations are applied by operators, not agents.

```bash
# Via Supabase MCP or dashboard SQL editor
# apply_migration path: supabase/migrations/NNNN_description.sql
```

## Safety Rules

- Never `DROP` without backup verification
- Use `IF EXISTS` / `IF NOT EXISTS`
- Add columns as `NULLABLE` first
- Backfill data before adding `NOT NULL`

CI runs `scripts/check-migrations.sh` on every pull request.

## Production (deshimock Supabase project)

Applied through `0007_supabase_cleanup` (drops legacy `region` and unused slot-concurrency tables). Re-apply locally with the SQL files in order, or use Supabase MCP `apply_migration` with the same filenames.
