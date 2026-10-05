"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import type { RowSet } from "@/src/schema/ir";
import { parseSchema } from "@/src/schema/parse";
import { getSession, subscribeSession, updateSession } from "@/src/ui/session";
import { defaultSchemaName, savedSchemaOptions } from "@/src/ui/saved-schemas";
import { workbenchState } from "@/src/ui/workbench-state";

type HistoryRow = {
  id: string;
  schemaName: string;
  rowsPerTable: number;
  createdAt: string;
};

export function SchemaForm() {
  const [schema, setSchema] = useState("");
  const [rows, setRows] = useState(String(limits.defaultRows));
  const [failure, setFailure] = useState<string | null>(null);
  const [saved, setSaved] = useState<HistoryRow[]>([]);
  const [picked, setPicked] = useState("");
  const [schemaName, setSchemaName] = useState("");
  const [generatedRows, setGeneratedRows] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [listVersion, setListVersion] = useState(0);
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
    state.message === copy.pasteTooLarge || state.message === copy.tooManyTables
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
    setFailure(null);
    try {
      const response = await fetch(`/api/history/${id}`);
      const body = (await response.json()) as {
        message?: string;
        source?: string;
        rowsPerTable?: number;
      };
      if (!response.ok || typeof body.source !== "string") {
        setFailure(body.message ?? copy.runFailure);
        return;
      }
      setSchema(body.source);
      if (typeof body.rowsPerTable === "number") {
        setRows(String(body.rowsPerTable));
      }
    } catch {
      setFailure(copy.runFailure);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (running || state.generateDisabled) {
      return;
    }

    setFailure(null);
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
      };
      if (!response.ok || !body.rows || !body.sql || !body.json || !body.csv) {
        updateSession({ phase: "error" });
        setFailure(body.message ?? copy.runFailure);
        return;
      }

      const ir = parseSchema(schema);
      setGeneratedRows(parsedRows);
      setSchemaName(defaultSchemaName(ir.tables.map((table) => table.name)));
      updateSession({
        phase: "ready",
        ir,
        rows: body.rows,
        exports: { sql: body.sql, json: body.json, csv: body.csv },
      });
    } catch {
      updateSession({ phase: "error" });
      setFailure(copy.runFailure);
    }
  }

  async function onSave() {
    if (!session.exports || saving || generatedRows === null) {
      return;
    }
    setSaving(true);
    setFailure(null);
    try {
      const response = await fetch("/api/history", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          schemaName,
          source: schema,
          rowsPerTable: generatedRows,
          sql: session.exports.sql,
          json: session.exports.json,
          csv: session.exports.csv,
        }),
      });
      const body = (await response.json()) as { id?: string; message?: string };
      if (!response.ok || typeof body.id !== "string") {
        setFailure(body.message ?? copy.runFailure);
        setSaving(false);
        return;
      }
      setListVersion((version) => version + 1);
      setSaving(false);
    } catch {
      setFailure(copy.runFailure);
      setSaving(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => void onSubmit(event)}
    >
      {failure ? (
        <p role="alert" className="text-destructive text-sm">
          {failure}
        </p>
      ) : null}
      <div className="flex flex-col gap-2">
        <Label htmlFor="saved-schema" className="font-semibold">
          Saved schemas
        </Label>
        <select
          id="saved-schema"
          name="savedSchema"
          value={picked}
          className="border-input dark:bg-input/30 h-8 w-full rounded-lg border bg-transparent px-2.5 text-sm"
          onChange={(event) => {
            void loadSaved(event.target.value);
          }}
        >
          <option value=""></option>
          {options.map((row) => (
            <option key={row.id} value={row.id}>
              {row.schemaName}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="schema" className="font-semibold">
          Schema
        </Label>
        <p className="text-muted-foreground text-base">{copy.schemaHelper}</p>
        <Textarea
          id="schema"
          name="schema"
          value={schema}
          spellCheck={false}
          aria-invalid={schemaMessage !== null}
          className="min-h-80 font-mono text-[13px] leading-normal"
          onChange={(event) => {
            setSchema(event.target.value);
          }}
        />
        {schemaMessage ? (
          <p role="alert" className="text-destructive text-sm">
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
        <p className="text-muted-foreground text-base">{copy.rowHint}</p>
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
        <div className="flex flex-col gap-2">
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
          <p className="text-muted-foreground text-base">{copy.storage}</p>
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
        </div>
      ) : null}
    </form>
  );
}
