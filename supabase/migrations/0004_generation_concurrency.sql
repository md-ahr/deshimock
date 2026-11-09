-- Rollback: DROP TABLE generation_inflight; (and related policies/functions).

CREATE TABLE generation_inflight (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  run_id UUID NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

ALTER TABLE generation_inflight ENABLE ROW LEVEL SECURITY;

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

REVOKE ALL ON TABLE public.generation_inflight FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.try_acquire_generation_inflight(UUID, UUID, INTEGER)
  FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.release_generation_inflight(UUID, UUID)
  FROM PUBLIC, anon, authenticated;

GRANT ALL ON TABLE public.generation_inflight TO service_role;

GRANT EXECUTE ON FUNCTION public.try_acquire_generation_inflight(UUID, UUID, INTEGER)
  TO service_role;
GRANT EXECUTE ON FUNCTION public.release_generation_inflight(UUID, UUID)
  TO service_role;
