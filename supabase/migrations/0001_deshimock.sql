-- Rollback: drop policies, tables, and handle_new_user trigger in reverse dependency order.

CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_schemas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  schema_name TEXT NOT NULL,
  raw_sql TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE generation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_schema_id UUID NOT NULL REFERENCES user_schemas(id) ON DELETE CASCADE,
  rows_per_table INTEGER NOT NULL,
  sql_export TEXT NOT NULL,
  json_export TEXT NOT NULL,
  csv_export TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_schemas ENABLE ROW LEVEL SECURITY;
ALTER TABLE generation_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_select ON users
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY user_schemas_select ON user_schemas
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY user_schemas_insert ON user_schemas
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY generation_history_select ON generation_history
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY generation_history_insert ON generation_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.users (id, email, name)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'name', ''));
  RETURN new;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
