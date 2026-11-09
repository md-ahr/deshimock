-- Rollback: re-run 0004_generation_concurrency.sql glm_slots section; re-add region if needed manually.
-- Removes remote-only generation_history.region and unused GLM slot concurrency (Gemini path).

ALTER TABLE generation_history DROP COLUMN IF EXISTS region;

REVOKE ALL ON FUNCTION public.try_acquire_glm_slot(UUID, INTEGER)
  FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.release_glm_slot(UUID)
  FROM PUBLIC, anon, authenticated, service_role;

DROP FUNCTION IF EXISTS public.try_acquire_glm_slot(UUID, INTEGER);
DROP FUNCTION IF EXISTS public.release_glm_slot(UUID);

DROP TABLE IF EXISTS public.glm_slots;
