-- Rollback:
-- ALTER TABLE generation_history DROP COLUMN IF EXISTS cost_usd;
-- ALTER TABLE generation_history DROP COLUMN IF EXISTS completion_tokens;
-- ALTER TABLE generation_history DROP COLUMN IF EXISTS prompt_tokens;

ALTER TABLE generation_history
  ADD COLUMN IF NOT EXISTS prompt_tokens INT,
  ADD COLUMN IF NOT EXISTS completion_tokens INT,
  ADD COLUMN IF NOT EXISTS cost_usd NUMERIC(10, 6);
