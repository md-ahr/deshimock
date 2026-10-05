"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import type { RowSet } from "@/src/schema/ir";
import { parseSchema } from "@/src/schema/parse";
import { getSession, subscribeSession, updateSession } from "@/src/ui/session";
import { workbenchState } from "@/src/ui/workbench-state";

export function SchemaForm() {
  const [schema, setSchema] = useState("");
  const [rows, setRows] = useState(String(limits.defaultRows));
  const [failure, setFailure] = useState<string | null>(null);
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

      updateSession({
        phase: "ready",
        ir: parseSchema(schema),
        rows: body.rows,
        exports: { sql: body.sql, json: body.json, csv: body.csv },
      });
    } catch {
      updateSession({ phase: "error" });
      setFailure(copy.runFailure);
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
    </form>
  );
}
