"use client";

import { useState, useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import { getSession, subscribeSession } from "@/src/ui/session";
import { workbenchState } from "@/src/ui/workbench-state";

export function SchemaForm() {
  const [schema, setSchema] = useState("");
  const [rows, setRows] = useState(String(limits.defaultRows));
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

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        if (running || state.generateDisabled) {
          return;
        }
      }}
    >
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
