ALTER TABLE generation_history
  ADD COLUMN removed_at TIMESTAMPTZ;

CREATE POLICY generation_history_delete ON generation_history
  FOR DELETE
  USING (auth.uid() = user_id);
