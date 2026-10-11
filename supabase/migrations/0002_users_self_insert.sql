-- Rollback: DROP POLICY users_insert ON users;

CREATE POLICY users_insert ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);
