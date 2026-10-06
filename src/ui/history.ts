import { cacheLife, cacheTag } from "next/cache";

import { createSupabaseAdmin } from "../auth/admin-client";
import { copy } from "../config/copy";
import type { RowSet } from "../schema/ir";
import { historyCacheTag, historyRunCacheTag } from "./cache-tags";
import { schemaStillReferenced } from "./history-delete";
import {
  historyRetentionCutoff,
  isHistoryExpired,
  keptHistory,
} from "./history-retention";
import { profileRowFromAuth } from "./profile-row";
import { matchingSavedRun, matchingSavedSchema } from "./schema-match";

export function historyBanner(): string {
  return copy.savedRun;
}

export function sortHistory<T extends { createdAt: string }>(rows: T[]): T[] {
  return [...rows].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  );
}

export function historyListView(
  rows: HistoryListItem[],
): { kind: "empty" } | { kind: "table"; rows: HistoryListItem[] } {
  if (rows.length === 0) {
    return { kind: "empty" };
  }
  return { kind: "table", rows };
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
  source: string;
};

export type SaveHistoryInput = {
  schemaName: string;
  source: string;
  rowsPerTable: number;
  sql: string;
  json: string;
  csv: Record<string, string>;
};

type HistoryListRecord = {
  id: string;
  rows_per_table: number;
  created_at: string;
  removed_at: string | null;
  user_schemas: { schema_name: string } | { schema_name: string }[] | null;
};

type HistoryDetailRecord = {
  id?: string;
  user_schema_id?: string;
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

function rawSql(value: HistoryDetailRecord["user_schemas"]): string {
  if (Array.isArray(value)) {
    return value[0]?.raw_sql ?? "";
  }
  return value?.raw_sql ?? "";
}

async function ensureProfileRow(
  admin: NonNullable<ReturnType<typeof createSupabaseAdmin>>,
  user: { id: string; email?: string; user_metadata?: Record<string, unknown> },
): Promise<boolean> {
  const name = user.user_metadata?.name;
  const row = profileRowFromAuth({
    id: user.id,
    email: user.email,
    name: typeof name === "string" ? name : undefined,
  });
  const { error } = await admin.from("users").upsert(row, { onConflict: "id" });
  return !error;
}

export async function saveHistory(
  input: SaveHistoryInput,
): Promise<
  { ok: true; id: string; userId: string } | { ok: false; status: 401 | 502 }
> {
  const supabase = await supabaseServer();
  if (!supabase) {
    return { ok: false, status: 401 };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { ok: false, status: 401 };
  }

  const admin = createSupabaseAdmin();
  if (!admin) {
    return { ok: false, status: 502 };
  }

  if (!(await ensureProfileRow(admin, userData.user))) {
    return { ok: false, status: 502 };
  }

  const userId = userData.user.id;
  await purgeExpiredHistory(userId);

  const { data: existing } = await admin
    .from("generation_history")
    .select(
      "id, user_schema_id, rows_per_table, created_at, removed_at, user_schemas(raw_sql)",
    )
    .eq("user_id", userId)
    .is("removed_at", null);

  const records = (existing ?? []) as (HistoryDetailRecord & {
    user_schema_id: string;
  })[];
  const mapped = records.map((row) => ({
    id: row.id ?? "",
    schemaId: row.user_schema_id,
    source: rawSql(row.user_schemas),
    rowsPerTable: row.rows_per_table,
    createdAt: row.created_at,
    removedAt: row.removed_at,
  }));
  const now = new Date();
  const runMatch = matchingSavedRun(mapped, input, now);
  if (runMatch) {
    const { error: schemaUpdateError } = await admin
      .from("user_schemas")
      .update({ schema_name: input.schemaName })
      .eq("id", runMatch.schemaId)
      .eq("user_id", userId);
    if (schemaUpdateError) {
      return { ok: false, status: 502 };
    }
    const { error: historyUpdateError } = await admin
      .from("generation_history")
      .update({
        sql_export: input.sql,
        json_export: input.json,
        csv_export: JSON.stringify(input.csv),
      })
      .eq("id", runMatch.id)
      .eq("user_id", userId);
    if (historyUpdateError) {
      return { ok: false, status: 502 };
    }
    return { ok: true, id: runMatch.id, userId };
  }

  const schemaMatch = matchingSavedSchema(mapped, input.source, now);
  let schemaId = schemaMatch?.schemaId;
  if (!schemaId) {
    const { data: schema, error: schemaError } = await admin
      .from("user_schemas")
      .insert({
        user_id: userId,
        schema_name: input.schemaName,
        raw_sql: input.source,
      })
      .select("id")
      .single();

    if (schemaError || !schema) {
      return { ok: false, status: 502 };
    }
    schemaId = (schema as { id: string }).id;
  } else {
    const { error: schemaUpdateError } = await admin
      .from("user_schemas")
      .update({ schema_name: input.schemaName })
      .eq("id", schemaId)
      .eq("user_id", userId);
    if (schemaUpdateError) {
      return { ok: false, status: 502 };
    }
  }

  const { data: history, error: historyError } = await admin
    .from("generation_history")
    .insert({
      user_id: userId,
      user_schema_id: schemaId,
      rows_per_table: input.rowsPerTable,
      sql_export: input.sql,
      json_export: input.json,
      csv_export: JSON.stringify(input.csv),
    })
    .select("id")
    .single();

  if (historyError || !history) {
    return { ok: false, status: 502 };
  }

  return { ok: true, id: (history as { id: string }).id, userId };
}

export async function purgeExpiredHistory(
  userId: string,
  now = new Date(),
): Promise<void> {
  const admin = createSupabaseAdmin();
  if (!admin) {
    return;
  }

  const cutoff = historyRetentionCutoff(now).toISOString();
  const { data, error } = await admin
    .from("generation_history")
    .select("user_schema_id")
    .eq("user_id", userId)
    .lte("created_at", cutoff);

  if (error || !data || data.length === 0) {
    return;
  }

  const schemaIds = [
    ...new Set(
      (data as { user_schema_id: string }[]).map((row) => row.user_schema_id),
    ),
  ];
  await admin
    .from("user_schemas")
    .delete()
    .in("id", schemaIds)
    .eq("user_id", userId);
}

export async function deleteHistory(
  id: string,
): Promise<
  { ok: true; userId: string } | { ok: false; status: 401 | 404 | 502 }
> {
  const supabase = await supabaseServer();
  if (!supabase) {
    return { ok: false, status: 401 };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return { ok: false, status: 401 };
  }

  const admin = createSupabaseAdmin();
  if (!admin) {
    return { ok: false, status: 502 };
  }

  const userId = userData.user.id;
  await purgeExpiredHistory(userId);

  const { data, error } = await admin
    .from("generation_history")
    .select("id, user_schema_id, removed_at")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return { ok: false, status: 502 };
  }

  const row = data as {
    id: string;
    user_schema_id: string;
    removed_at: string | null;
  } | null;
  if (!row || row.removed_at) {
    return { ok: false, status: 404 };
  }

  const { error: updateError } = await admin
    .from("generation_history")
    .update({
      removed_at: new Date().toISOString(),
      sql_export: "",
      json_export: "{}",
      csv_export: "{}",
    })
    .eq("id", id)
    .eq("user_id", userId);

  if (updateError) {
    return { ok: false, status: 502 };
  }

  const { data: siblings, error: siblingError } = await admin
    .from("generation_history")
    .select("id, user_schema_id, removed_at")
    .eq("user_schema_id", row.user_schema_id)
    .eq("user_id", userId);

  if (siblingError) {
    return { ok: false, status: 502 };
  }

  const referenced = schemaStillReferenced(
    (
      (siblings ?? []) as {
        id: string;
        user_schema_id: string;
        removed_at: string | null;
      }[]
    ).map((entry) => ({
      id: entry.id,
      userSchemaId: entry.user_schema_id,
      removedAt: entry.removed_at,
    })),
    { id: row.id, userSchemaId: row.user_schema_id },
  );

  if (!referenced) {
    const { error: schemaError } = await admin
      .from("user_schemas")
      .update({ schema_name: "", raw_sql: "" })
      .eq("id", row.user_schema_id)
      .eq("user_id", userId);

    if (schemaError) {
      return { ok: false, status: 502 };
    }
  }

  return { ok: true, userId };
}

async function signedInUserId(): Promise<string | null> {
  "use cache: private";
  const supabase = await supabaseServer();
  if (!supabase) {
    return null;
  }
  const { data } = await supabase.auth.getUser();
  return data.user?.id ?? null;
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

export async function findSavedRun(input: {
  source: string;
  rowsPerTable: number;
}): Promise<
  { ok: true; run: (SavedRun & { id: string }) | null } | { ok: false }
> {
  const userId = await signedInUserId();
  if (userId === null) {
    return { ok: false };
  }

  await purgeExpiredHistory(userId);

  const admin = createSupabaseAdmin();
  if (!admin) {
    return { ok: false };
  }

  const { data } = await admin
    .from("generation_history")
    .select(
      "id, sql_export, json_export, csv_export, rows_per_table, created_at, removed_at, user_schemas(raw_sql)",
    )
    .eq("user_id", userId)
    .is("removed_at", null);

  const records = (data ?? []) as HistoryDetailRecord[];
  const match = matchingSavedRun(
    records.map((row) => ({
      id: row.id ?? "",
      source: rawSql(row.user_schemas),
      rowsPerTable: row.rows_per_table,
      createdAt: row.created_at,
      removedAt: row.removed_at,
      record: row,
    })),
    input,
    new Date(),
  );
  if (!match || match.id === "") {
    return { ok: true, run: null };
  }

  try {
    return {
      ok: true,
      run: {
        id: match.id,
        sql: match.record.sql_export,
        json: match.record.json_export,
        csv: parseCsv(match.record.csv_export),
        rowsPerTable: match.record.rows_per_table,
        rows: parseRows(match.record.json_export),
        source: match.source,
      },
    };
  } catch {
    return { ok: true, run: null };
  }
}

export async function listHistory(): Promise<
  { ok: true; rows: HistoryListItem[] } | { ok: false }
> {
  const userId = await signedInUserId();
  if (userId === null) {
    return { ok: false };
  }

  await purgeExpiredHistory(userId);

  return {
    ok: true,
    rows: sortHistory(
      keptHistory(await listHistoryByUserId(userId), new Date()),
    ),
  };
}

export async function readHistory(
  id: string,
): Promise<{ ok: true; run: SavedRun } | { ok: false; status: 401 | 404 }> {
  const userId = await signedInUserId();
  if (userId === null) {
    return { ok: false, status: 401 };
  }

  await purgeExpiredHistory(userId);

  const cached = await readHistoryByUserId(userId, id);
  if (
    cached === null ||
    cached.removedAt ||
    isHistoryExpired(cached.createdAt, new Date())
  ) {
    return { ok: false, status: 404 };
  }
  return { ok: true, run: cached.run };
}

async function listHistoryByUserId(
  userId: string,
): Promise<(HistoryListItem & { removedAt: string | null })[]> {
  "use cache";
  cacheTag(historyCacheTag(userId));
  cacheLife("minutes");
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

async function readHistoryByUserId(
  userId: string,
  id: string,
): Promise<{
  run: SavedRun;
  createdAt: string;
  removedAt: string | null;
} | null> {
  "use cache";
  cacheTag(historyCacheTag(userId));
  cacheTag(historyRunCacheTag(id));
  cacheLife("hours");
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
