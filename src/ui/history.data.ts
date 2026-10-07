import { createServerClient } from "@supabase/ssr";

import { createSupabaseAdmin } from "../auth/admin-client";
import type { RowSet } from "../schema/ir";
import type { HistoryListItem, SavedRun } from "./history";

type HistoryListRecord = {
  id: string;
  rows_per_table: number;
  created_at: string;
  removed_at: string | null;
  user_schemas: { schema_name: string } | { schema_name: string }[] | null;
};

type HistoryDetailRecord = {
  sql_export: string;
  json_export: string;
  csv_export: string;
  rows_per_table: number;
  created_at: string;
  removed_at: string | null;
  user_schemas: { raw_sql: string } | { raw_sql: string }[] | null;
};

async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  if (url === "" || key === "") {
    return null;
  }

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components can read cookies when the response is already streaming.
        }
      },
    },
  });
}

function schemaName(value: HistoryListRecord["user_schemas"]): string {
  if (Array.isArray(value)) {
    return value[0]?.schema_name ?? "";
  }
  return value?.schema_name ?? "";
}

function rawSql(value: HistoryDetailRecord["user_schemas"]): string {
  if (Array.isArray(value)) {
    return value[0]?.raw_sql ?? "";
  }
  return value?.raw_sql ?? "";
}

function parseRows(json: string): RowSet {
  const parsed: unknown = JSON.parse(json);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  return parsed as RowSet;
}

function parseCsv(json: string): Record<string, string> {
  const parsed: unknown = JSON.parse(json);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return {};
  }
  const csv: Record<string, string> = {};
  for (const [table, text] of Object.entries(parsed)) {
    if (typeof text === "string") {
      csv[table] = text;
    }
  }
  return csv;
}

export async function readSignedInUserId(): Promise<string | null> {
  const supabase = await supabaseServer();
  if (!supabase) {
    return null;
  }
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
}

export async function readListHistoryByUserId(
  userId: string,
): Promise<(HistoryListItem & { removedAt: string | null })[]> {
  const admin = createSupabaseAdmin();
  if (!admin) {
    return [];
  }
  const { data } = await admin
    .from("generation_history")
    .select(
      "id, rows_per_table, created_at, removed_at, user_schemas(schema_name)",
    )
    .eq("user_id", userId)
    .is("removed_at", null);
  const records = (data ?? []) as HistoryListRecord[];
  return records.map((row) => ({
    id: row.id,
    schemaName: schemaName(row.user_schemas),
    rowsPerTable: row.rows_per_table,
    createdAt: row.created_at,
    removedAt: row.removed_at,
  }));
}

export async function readHistoryByUserId(
  userId: string,
  id: string,
): Promise<{
  run: SavedRun;
  createdAt: string;
  removedAt: string | null;
} | null> {
  const admin = createSupabaseAdmin();
  if (!admin) {
    return null;
  }
  const { data } = await admin
    .from("generation_history")
    .select(
      "sql_export, json_export, csv_export, rows_per_table, created_at, removed_at, user_schemas(raw_sql)",
    )
    .eq("id", id)
    .eq("user_id", userId)
    .is("removed_at", null)
    .maybeSingle();
  if (!data) {
    return null;
  }
  const record = data as HistoryDetailRecord;
  try {
    return {
      createdAt: record.created_at,
      removedAt: record.removed_at,
      run: {
        sql: record.sql_export,
        json: record.json_export,
        csv: parseCsv(record.csv_export),
        rowsPerTable: record.rows_per_table,
        rows: parseRows(record.json_export),
        source: rawSql(record.user_schemas),
      },
    };
  } catch {
    return null;
  }
}
