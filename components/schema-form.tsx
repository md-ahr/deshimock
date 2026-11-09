"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

import { notifyAction } from "@/components/notify-action";
import { SavedSchemaSelect } from "@/components/saved-schema-select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EVENTS } from "@/src/analytics/events";
import { trackEvent } from "@/src/analytics/posthog";
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import { TurnstileWidget } from "@/src/turnstile/client";
import type { RowSet } from "@/src/schema/ir";
import { parseSchema } from "@/src/schema/parse";
import { createSupabaseBrowserClient } from "@/src/auth/browser";
import { getSession, subscribeSession, updateSession } from "@/src/ui/session";
import { savedSchemaLabel, savedSchemaOptions } from "@/src/ui/saved-schemas";
import { generateFailureMessage } from "@/src/ui/generate-response";
import {
  defaultWorkbenchInputs,
  workbenchState,
} from "@/src/ui/workbench-state";

type HistoryRow = {
  id: string;
  schemaName: string;
  rowsPerTable: number;
  createdAt: string;
};

export function SchemaForm() {
  const [schema, setSchema] = useState("");
  const [rows, setRows] = useState(String(limits.defaultRows));
  const [saved, setSaved] = useState<HistoryRow[]>([]);
  const [savedLoading, setSavedLoading] = useState(true);
  const [picked, setPicked] = useState("");
  const [schemaName, setSchemaName] = useState("");
  const [listVersion, setListVersion] = useState(0);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [signedIn, setSignedIn] = useState(true);
  const schemaRef = useRef<HTMLTextAreaElement>(null);
  const session = useSyncExternalStore(
    subscribeSession,
    getSession,
    getSession,
  );
  const parsedRows = Number(rows);
  const state = workbenchState({
    schema,
    schemaName,
    rows: Number.isFinite(parsedRows) ? parsedRows : Number.NaN,
    phase: session.phase,
    signedIn,
  });
  const schemaMessage =
    state.message === copy.pasteTooLarge ||
    state.message === copy.tooManyTables ||
    state.message === copy.unrecognizedSchema ||
    state.message === copy.unreadableSchema
      ? state.message
      : null;
  const rowMessage = state.message === copy.badRowCount ? state.message : null;
  const running = session.phase === "running";
  const options = savedSchemaOptions(saved);
  const schemaNameMissing =
    schemaName.trim().length === 0 && schema.trim().length > 0;

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const supabase = createSupabaseBrowserClient();
        const { data: userData } = await supabase.auth.getUser();
        if (!active) {
          return;
        }
        const isSignedIn = userData.user !== null;
        setSignedIn(isSignedIn);
        if (!isSignedIn) {
          setSavedLoading(false);
          return;
        }
        const response = await fetch("/api/history");
        if (!response.ok) {
          return;
        }
        const body = (await response.json()) as HistoryRow[];
        if (active && Array.isArray(body)) {
          setSaved(body);
        }
      } catch {
        // The textarea still accepts a new paste when history cannot load.
      } finally {
        if (active) {
          setSavedLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [listVersion]);

  async function loadSaved(id: string) {
    setPicked(id);
    if (id === "") {
      return;
    }
    try {
      const response = await fetch(`/api/history/${id}`);
      const body = (await response.json()) as {
        message?: string;
        source?: string;
        rowsPerTable?: number;
      };
      if (!response.ok || typeof body.source !== "string") {
        notifyAction("error", body.message ?? copy.runFailure);
        return;
      }
      setSchema(body.source);
      setSchemaName(savedSchemaLabel(options, id));
      if (typeof body.rowsPerTable === "number") {
        setRows(String(body.rowsPerTable));
      }
    } catch {
      notifyAction("error", copy.runFailure);
    }
  }

  function clearWorkbenchInputs() {
    const defaults = defaultWorkbenchInputs();
    setSchema(defaults.schema);
    setSchemaName(defaults.schemaName);
    setRows(String(defaults.rows));
    setPicked("");
  }

  async function persistRun(input: {
    name: string;
    source: string;
    rowsPerTable: number;
    exports: { sql: string; json: string; csv: Record<string, string> };
    promptTokens?: number;
    completionTokens?: number;
    costUsd?: number;
  }): Promise<{ ok: true; id: string } | { ok: false }> {
    try {
      const response = await fetch("/api/history", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          schemaName: input.name,
          source: input.source,
          rowsPerTable: input.rowsPerTable,
          sql: input.exports.sql,
          json: input.exports.json,
          csv: input.exports.csv,
          promptTokens: input.promptTokens,
          completionTokens: input.completionTokens,
          costUsd: input.costUsd,
        }),
      });
      const body = (await response.json()) as { id?: string; message?: string };
      if (!response.ok || typeof body.id !== "string") {
        notifyAction("error", body.message ?? copy.saveFailure);
        return { ok: false };
      }
      setPicked(body.id);
      setListVersion((version) => version + 1);
      notifyAction("success", copy.savedRunSuccess);
      return { ok: true, id: body.id };
    } catch {
      notifyAction("error", copy.saveFailure);
      return { ok: false };
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (running || state.generateDisabled) {
      return;
    }

    updateSession({ phase: "running", step: { kind: "reading" } });
    try {
      let tableCount = 0;
      try {
        tableCount = parseSchema(schema).tables.length;
        trackEvent(EVENTS.SCHEMA_PASTED, { tableCount });
      } catch {
        // Validation errors surface after the API call.
      }
      trackEvent(EVENTS.GENERATION_STARTED, {
        tableCount,
        rowsPerTable: parsedRows,
      });
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          source: schema,
          rowsPerTable: parsedRows,
          ...(turnstileToken ? { turnstileToken } : {}),
        }),
      });
      const body = (await response.json()) as {
        message?: string;
        rows?: RowSet;
        sql?: string;
        json?: string;
        csv?: Record<string, string>;
        runsLeft?: number;
        historyId?: string;
        reused?: boolean;
        guest?: boolean;
        llmUsage?: { promptTokens: number; completionTokens: number };
        costUsd?: number;
      };
      if (!response.ok || !body.rows || !body.sql || !body.json || !body.csv) {
        updateSession({ phase: "error" });
        trackEvent(EVENTS.GENERATION_FAILED, { tableCount });
        notifyAction(
          "error",
          generateFailureMessage(response.status, body.message),
        );
        return;
      }
      trackEvent(EVENTS.GENERATION_COMPLETED, {
        tableCount,
        rowsPerTable: parsedRows,
      });

      const sourceForRun = schema;
      const ir = parseSchema(sourceForRun);
      const name = schemaName.trim();
      const exports = { sql: body.sql, json: body.json, csv: body.csv };
      updateSession({
        phase: "ready",
        ir,
        rows: body.rows,
        exports,
        runsLeft:
          typeof body.runsLeft === "number" ? body.runsLeft : session.runsLeft,
      });

      if (body.reused && typeof body.historyId === "string") {
        setPicked(body.historyId);
        setListVersion((version) => version + 1);
        notifyAction("success", copy.savedRun);
        clearWorkbenchInputs();
        return;
      }

      if (!signedIn || body.guest === true) {
        if (body.reused) {
          notifyAction("success", copy.savedRun);
        }
        if (typeof body.runsLeft === "number") {
          updateSession({ runsLeft: body.runsLeft });
        }
        return;
      }

      const saved = await persistRun({
        name,
        source: sourceForRun,
        rowsPerTable: parsedRows,
        exports,
        promptTokens: body.llmUsage?.promptTokens,
        completionTokens: body.llmUsage?.completionTokens,
        costUsd: body.costUsd,
      });
      if (saved.ok && typeof body.runsLeft === "number" && body.runsLeft > 0) {
        updateSession({ runsLeft: body.runsLeft - 1 });
      }
      clearWorkbenchInputs();
    } catch {
      updateSession({ phase: "error" });
      notifyAction("error", copy.runFailure);
    }
  }

  function onClearSchema() {
    setSchema("");
    setPicked("");
    schemaRef.current?.focus();
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => void onSubmit(event)}
    >
      {signedIn ? (
        <Card className="flex flex-col gap-3 p-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="saved-schema" className="font-semibold">
              Saved schemas
            </Label>
            <p className="text-muted-foreground text-sm">
              {copy.savedSchemasHelper}
            </p>
            <SavedSchemaSelect
              id="saved-schema"
              value={picked}
              options={options}
              loading={savedLoading}
              onPick={(id) => {
                void loadSaved(id);
              }}
            />
          </div>
        </Card>
      ) : null}
      <Card className="flex flex-col gap-4 p-4">
        {signedIn ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor="schema-name" className="font-semibold">
              {copy.schemaNameLabel}
            </Label>
            <Input
              id="schema-name"
              name="schemaName"
              placeholder={copy.placeholderSchemaName}
              value={schemaName}
              required
              aria-invalid={schemaNameMissing}
              aria-describedby={
                schemaNameMissing ? "schema-name-error" : "schema-name-hint"
              }
              onChange={(event) => {
                setSchemaName(event.target.value);
              }}
            />
            <p id="schema-name-hint" className="text-muted-foreground text-sm">
              {copy.storage}
            </p>
            {schemaNameMissing ? (
              <p
                id="schema-name-error"
                role="alert"
                className="text-destructive text-sm"
              >
                {copy.schemaNameRequired}
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">{copy.guestStorage}</p>
        )}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="schema" className="font-semibold">
              Schema
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={schema.trim().length === 0 || running}
              onClick={onClearSchema}
            >
              {copy.clearSchema}
            </Button>
          </div>
          <p className="text-muted-foreground text-base">{copy.schemaHelper}</p>
          <Textarea
            ref={schemaRef}
            id="schema"
            data-testid="schema-input"
            name="schema"
            placeholder={copy.placeholderSchema}
            value={schema}
            spellCheck={false}
            aria-invalid={schemaMessage !== null}
            aria-describedby={schemaMessage ? "schema-error" : undefined}
            className="min-h-80 font-mono text-[13px] leading-normal"
            onChange={(event) => {
              setSchema(event.target.value);
            }}
          />
          {schemaMessage ? (
            <p
              id="schema-error"
              role="alert"
              className="text-destructive text-sm"
            >
              {schemaMessage}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="rows" className="font-semibold">
            Rows per table
          </Label>
          <Input
            id="rows"
            name="rows"
            type="number"
            inputMode="numeric"
            min={1}
            max={limits.maxRows}
            placeholder={copy.placeholderRows}
            value={rows}
            aria-invalid={rowMessage !== null}
            onChange={(event) => {
              setRows(event.target.value);
            }}
          />
          {rowMessage ? (
            <p role="alert" className="text-destructive text-sm">
              {rowMessage}
            </p>
          ) : null}
          <p className="text-muted-foreground text-sm">{copy.rowHint}</p>
        </div>
        <TurnstileWidget onSuccess={setTurnstileToken} />
        <Button
          type="submit"
          disabled={state.generateDisabled}
          aria-busy={running}
          className="w-fit"
        >
          {running ? copy.generating : copy.generate}
        </Button>
      </Card>
    </form>
  );
}
