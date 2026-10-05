import { copy } from "../config/copy";
import type { RowSet } from "../schema/ir";

export function historyBanner(): string {
  return copy.savedRun;
}

export function sortHistory<T extends { createdAt: string }>(rows: T[]): T[] {
  return [...rows].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  );
}

export type HistoryListItem = {
  id: string;
  schemaName: string;
  rowsPerTable: number;
  createdAt: string;
};

export type SavedRun = {
  sql: string;
  json: string;
  csv: Record<string, string>;
  rowsPerTable: number;
  rows: RowSet;
};

type HistoryListRecord = {
  id: string;
  rows_per_table: number;
  created_at: string;
  user_schemas: { schema_name: string } | { schema_name: string }[] | null;
};

type HistoryDetailRecord = {
  sql_export: string;
  json_export: string;
  csv_export: string;
  rows_per_table: number;
};

async function supabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
  if (url === "" || key === "") {
    return null;
  }

  const { cookies } = await import("next/headers");
  const { createServerClient } = await import("@supabase/ssr");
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

export async function listHistory(): Promise<
  { ok: true; rows: HistoryListItem[] } | { ok: false }
> {
  const supabase = await supabaseServer();
  if (!supabase) {
    return { ok: false };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { ok: false };
  }

  const { data } = await supabase
    .from("generation_history")
    .select("id, rows_per_table, created_at, user_schemas(schema_name)")
    .eq("user_id", userData.user.id);

  const records = (data ?? []) as HistoryListRecord[];
  return {
    ok: true,
    rows: sortHistory(
      records.map((row) => ({
        id: row.id,
        schemaName: schemaName(row.user_schemas),
        rowsPerTable: row.rows_per_table,
        createdAt: row.created_at,
      })),
    ),
  };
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

export async function readHistory(
  id: string,
): Promise<{ ok: true; run: SavedRun } | { ok: false; status: 401 | 404 }> {
  const supabase = await supabaseServer();
  if (!supabase) {
    return { ok: false, status: 401 };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { ok: false, status: 401 };
  }

  const { data } = await supabase
    .from("generation_history")
    .select("sql_export, json_export, csv_export, rows_per_table")
    .eq("id", id)
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (!data) {
    return { ok: false, status: 404 };
  }

  const record = data as HistoryDetailRecord;
  try {
    return {
      ok: true,
      run: {
        sql: record.sql_export,
        json: record.json_export,
        csv: parseCsv(record.csv_export),
        rowsPerTable: record.rows_per_table,
        rows: parseRows(record.json_export),
      },
    };
  } catch {
    return { ok: false, status: 404 };
  }
}
