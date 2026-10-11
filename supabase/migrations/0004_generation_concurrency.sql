-- Rollback: DROP TABLE generation_inflight; DROP TABLE glm_slots; (and related policies/functions).

CREATE TABLE generation_inflight (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  run_id UUID NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE glm_slots (
  slot_id SMALLINT PRIMARY KEY CHECK (slot_id >= 1 AND slot_id <= 8),
  holder_run_id UUID,
  expires_at TIMESTAMPTZ
);

INSERT INTO glm_slots (slot_id) VALUES (1), (2), (3), (4);

ALTER TABLE generation_inflight ENABLE ROW LEVEL SECURITY;
ALTER TABLE glm_slots ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.try_acquire_generation_inflight(
  p_user_id UUID,
  p_run_id UUID,
  p_ttl_seconds INTEGER DEFAULT 150
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.generation_inflight
  WHERE expires_at < NOW();

  INSERT INTO public.generation_inflight (user_id, run_id, expires_at)
  VALUES (
    p_user_id,
    p_run_id,
    NOW() + make_interval(secs => GREATEST(p_ttl_seconds, 30))
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN EXISTS (
    SELECT 1
    FROM public.generation_inflight
    WHERE user_id = p_user_id AND run_id = p_run_id
  );
END;
$$;

CREATE FUNCTION public.release_generation_inflight(
  p_user_id UUID,
  p_run_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.generation_inflight
  WHERE user_id = p_user_id AND run_id = p_run_id;
END;
$$;

CREATE FUNCTION public.try_acquire_glm_slot(
  p_holder_run_id UUID,
  p_ttl_seconds INTEGER DEFAULT 130
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  picked SMALLINT;
BEGIN
  UPDATE public.glm_slots AS g
  SET
    holder_run_id = p_holder_run_id,
    expires_at = NOW() + make_interval(secs => GREATEST(p_ttl_seconds, 30))
  WHERE g.slot_id = (
    SELECT s.slot_id
    FROM public.glm_slots AS s
    WHERE s.holder_run_id IS NULL OR s.expires_at < NOW()
    ORDER BY s.slot_id
    LIMIT 1
    FOR UPDATE SKIP LOCKED
  )
  RETURNING g.slot_id INTO picked;

  RETURN picked IS NOT NULL;
END;
$$;

CREATE FUNCTION public.release_glm_slot(p_holder_run_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.glm_slots
  SET holder_run_id = NULL, expires_at = NULL
  WHERE holder_run_id = p_holder_run_id;
END;
$$;

REVOKE ALL ON TABLE public.generation_inflight FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.glm_slots FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.try_acquire_generation_inflight(UUID, UUID, INTEGER)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_generation_inflight(UUID, UUID)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.try_acquire_glm_slot(UUID, INTEGER)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_glm_slot(UUID)
  FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.generation_inflight TO service_role;
GRANT ALL ON TABLE public.glm_slots TO service_role;

GRANT EXECUTE ON FUNCTION public.try_acquire_generation_inflight(UUID, UUID, INTEGER)
  TO service_role;
GRANT EXECUTE ON FUNCTION public.release_generation_inflight(UUID, UUID)
  TO service_role;
GRANT EXECUTE ON FUNCTION public.try_acquire_glm_slot(UUID, INTEGER) TO service_role;
GRANT EXECUTE ON FUNCTION public.release_glm_slot(UUID) TO service_role;
