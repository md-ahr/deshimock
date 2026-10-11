-- Rollback:
-- ALTER TABLE users DROP CONSTRAINT IF EXISTS valid_quota_tier;
-- ALTER TABLE users DROP COLUMN IF EXISTS quota_tier;

ALTER TABLE users ADD COLUMN IF NOT EXISTS quota_tier TEXT NOT NULL DEFAULT 'free';

ALTER TABLE users DROP CONSTRAINT IF EXISTS valid_quota_tier;
ALTER TABLE users ADD CONSTRAINT valid_quota_tier
  CHECK (quota_tier IN ('free', 'paid'));
