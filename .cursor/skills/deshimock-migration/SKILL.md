---
name: deshimock-migration
description: Add a database migration to DeshiMock. Use when modifying the Supabase schema (new tables, columns, policies).
---

# Add a Database Migration

This skill guides creating a new Supabase migration file. **Agents do not execute migrations** — the operator applies them manually.

## Prerequisites

- Understand RLS (Row Level Security) policies
- Know the existing schema (`supabase/migrations/`)
- Read Supabase migration docs

## Steps

### 1. Determine Migration Number

Check existing migrations:

```bash
ls supabase/migrations/
# 0001_deshimock.sql
# 0002_users_self_insert.sql
# 0003_history_delete.sql
# 0004_generation_concurrency.sql
```

Use the next number: `0005_your_description.sql`

### 2. Create Migration File

Create `supabase/migrations/0005_description.sql`:

```sql
-- Migration: 0005_user_credits
-- Purpose: Add credits system for paid features
-- Author: Agent
-- Date: 2026-10-11

-- Add quota tier to users
ALTER TABLE users 
ADD COLUMN quota_tier TEXT NOT NULL DEFAULT 'free';

-- Create credits table
CREATE TABLE credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  source TEXT NOT NULL, -- 'purchase', 'admin', 'promo'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE credits ENABLE ROW LEVEL SECURITY;

-- User can read own credits
CREATE POLICY credits_select ON credits
  FOR SELECT
  USING (auth.uid() = user_id);

-- Only service role can insert (via API)
CREATE POLICY credits_insert ON credits
  FOR INSERT
  WITH CHECK (false); -- Blocked for direct user insert

-- Index for user queries
CREATE INDEX credits_user_id_idx ON credits(user_id);

-- Comment for documentation
COMMENT ON TABLE credits IS 'User credit balance for paid features';
COMMENT ON COLUMN credits.source IS 'Origin: purchase, admin grant, or promo';
```

### 3. Update TypeScript Types

If adding columns/tables used in TypeScript:

```typescript
// src/types/database.ts (if exists)
export interface UserRow {
  id: string;
  email: string;
  name: string;
  quota_tier: 'free' | 'paid';  // NEW
  created_at: string;
}

export interface CreditRow {
  id: string;
  user_id: string;
  amount: number;
  source: 'purchase' | 'admin' | 'promo';
  created_at: string;
}
```

### 4. Add RLS Policies

Always include RLS for user data:

```sql
-- SELECT: Users can read their own data
CREATE POLICY tablename_select ON tablename
  FOR SELECT
  USING (auth.uid() = user_id);

-- INSERT: Users can insert their own data (if allowed)
CREATE POLICY tablename_insert ON tablename
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- For admin-only tables, block user access:
CREATE POLICY tablename_insert ON tablename
  FOR INSERT
  WITH CHECK (false);
```

### 5. Write Rollback Script (Optional)

Create `supabase/migrations/0005_description_rollback.sql`:

```sql
-- Rollback: 0005_user_credits
-- Run this to undo the migration

DROP TABLE IF EXISTS credits;
ALTER TABLE users DROP COLUMN IF EXISTS quota_tier;
```

### 6. Document in Migration File

Always include:

```sql
-- Migration: NNNN_name
-- Purpose: What this migration does
-- Depends on: 0001_deshimock (if applicable)
-- Breaking: Yes/No (does it require code changes?)
```

### 7. Update README (If Complex)

For complex migrations, add to `supabase/migrations/README.md`:

```markdown
## 0005_user_credits

Adds credit system for monetization.

- `users.quota_tier`: 'free' or 'paid'
- `credits`: Tracks credit purchases and grants

**Required before deploy:** Update `src/quota/` to use new tier system.
```

## Important Rules

1. **Never execute migrations** — document only
2. **Always enable RLS** on user-facing tables
3. **Use CASCADE** for foreign keys to `users(id)`
4. **Add indexes** for frequently queried columns
5. **Comment tables and columns** for documentation

## Testing After Migration

After operator applies migration:

```bash
# Verify table exists
pnpm exec supabase db reset --linked  # Local only

# Test RLS policies manually
# 1. Try to SELECT as authenticated user
# 2. Try to SELECT as different user (should fail)
# 3. Try to INSERT (should follow policy)
```

## Checklist

- [ ] Migration file created with next number
- [ ] Header comments explain purpose
- [ ] RLS enabled and policies defined
- [ ] Indexes added for query patterns
- [ ] TypeScript types updated (if applicable)
- [ ] Rollback script created (for complex migrations)
- [ ] README updated (for complex migrations)
- [ ] **NOT executed** — operator applies later
