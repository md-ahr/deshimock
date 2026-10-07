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
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import type { RowSet } from "@/src/schema/ir";
import { parseSchema } from "@/src/schema/parse";
import { getSession, subscribeSession, updateSession } from "@/src/ui/session";
import { defaultSchemaName, savedSchemaOptions } from "@/src/ui/saved-schemas";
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
  const [generatedRows, setGeneratedRows] = useState<number | null>(null);
  const [generatedSource, setGeneratedSource] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedRunId, setSavedRunId] = useState<string | null>(null);
  const [listVersion, setListVersion] = useState(0);
  const schemaRef = useRef<HTMLTextAreaElement>(null);
  const session = useSyncExternalStore(
    subscribeSession,
    getSession,
    getSession,
  );
  const parsedRows = Number(rows);
  const state = workbenchState({
    schema,
    rows: Number.isFinite(parsedRows) ? parsedRows : Number.NaN,
    phase: session.phase,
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
  const ready = session.phase === "ready" && session.exports !== null;
  const options = savedSchemaOptions(saved);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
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
    setRows(String(defaults.rows));
    setPicked("");
  }

  async function persistRun(input: {
    name: string;
    source: string;
    rowsPerTable: number;
    exports: { sql: string; json: string; csv: Record<string, string> };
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
        }),
      });
      const body = (await response.json()) as { id?: string; message?: string };
      if (!response.ok || typeof body.id !== "string") {
        notifyAction("error", body.message ?? copy.saveFailure);
        return { ok: false };
      }
      setSavedRunId(body.id);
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

    setSavedRunId(null);
    updateSession({ phase: "running", step: { kind: "reading" } });
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ source: schema, rowsPerTable: parsedRows }),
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
      };
      if (!response.ok || !body.rows || !body.sql || !body.json || !body.csv) {
        updateSession({ phase: "error" });
        notifyAction("error", body.message ?? copy.runFailure);
        return;
      }

      const sourceForRun = schema;
      const ir = parseSchema(sourceForRun);
      const name = defaultSchemaName(ir.tables.map((table) => table.name));
      const exports = { sql: body.sql, json: body.json, csv: body.csv };
      setGeneratedSource(sourceForRun);
      setGeneratedRows(parsedRows);
      setSchemaName(name);
      updateSession({
        phase: "ready",
        ir,
        rows: body.rows,
        exports,
        runsLeft:
          typeof body.runsLeft === "number" ? body.runsLeft : session.runsLeft,
      });

      if (body.reused && typeof body.historyId === "string") {
        setSavedRunId(body.historyId);
        setPicked(body.historyId);
        setListVersion((version) => version + 1);
        notifyAction("success", copy.savedRun);
        clearWorkbenchInputs();
        return;
      }

      const saved = await persistRun({
        name,
        source: sourceForRun,
        rowsPerTable: parsedRows,
        exports,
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

  async function onSave() {
    if (!session.exports || saving || generatedRows === null) {
      return;
    }
    setSaving(true);
    const saved = await persistRun({
      name: schemaName,
      source: generatedSource,
      rowsPerTable: generatedRows,
      exports: session.exports,
    });
    setSaving(false);
    if (saved.ok && session.runsLeft !== null && session.runsLeft > 0) {
      updateSession({ runsLeft: session.runsLeft - 1 });
    }
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => void onSubmit(event)}
    >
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
      <Card className="flex flex-col gap-4 p-4">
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
            name="schema"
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
        <Button
          type="submit"
          disabled={state.generateDisabled}
          aria-busy={running}
          className="w-fit"
        >
          {running ? copy.generating : copy.generate}
        </Button>
        {ready ? (
          <div className="border-border flex flex-col gap-2 border-t pt-4">
            <Label htmlFor="schema-name" className="font-semibold">
              {copy.schemaNameLabel}
            </Label>
            <Input
              id="schema-name"
              name="schemaName"
              value={schemaName}
              onChange={(event) => {
                setSchemaName(event.target.value);
              }}
            />
            <p className="text-muted-foreground text-sm">{copy.storage}</p>
            {savedRunId === null ? (
              <Button
                type="button"
                variant="outline"
                className="w-fit"
                disabled={saving}
                onClick={() => {
                  void onSave();
                }}
              >
                {copy.saveSchema}
              </Button>
            ) : null}
          </div>
        ) : null}
      </Card>
    </form>
  );
}
