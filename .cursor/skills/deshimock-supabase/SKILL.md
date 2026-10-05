---
name: deshimock-supabase
description: Sets up DeshiMock Supabase Auth, RLS, and saved schemas. Use when adding login, history, or the Supabase client.
---

# Supabase

MCP server `supabase` in `.cursor/mcp.json`. Sign in once in Cursor Settings. Use `search_docs` for one question. Do not dump tool results into chat.

- Package `@supabase/ssr`. Server client in route handlers, browser client in `AuthForm` and `AppHeader`.
- The task that writes `supabase/migrations/0001_deshimock.sql` does not connect and does not run the SQL. Applying it is a later operator step with `apply_migration`, after the user signs in to the Supabase MCP.
- `get_project_url` and `get_publishable_keys` for env names. Never print the service role.
- After the project exists, drop `account` from the MCP `features` query to shrink the tool list.

`execute_sql` is for inspecting DeshiMock tables only. Refusing pasted user SQL is required. The migration enables RLS, owner select and insert, and `handle_new_user` on `auth.users`. No update or delete policy.
