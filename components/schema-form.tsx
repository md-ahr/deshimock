"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { copy } from "@/src/config/copy";
import { limits } from "@/src/config/limits";
import { workbenchState } from "@/src/ui/workbench-state";

export function SchemaForm() {
  const [schema, setSchema] = useState("");
  const [rows, setRows] = useState(String(limits.defaultRows));
  const parsedRows = Number(rows);
  const state = workbenchState({
    schema,
    rows: Number.isFinite(parsedRows) ? parsedRows : Number.NaN,
    phase: "idle",
  });

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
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
          className="min-h-80 font-mono text-[13px] leading-normal"
          onChange={(event) => {
            setSchema(event.target.value);
          }}
        />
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
          onChange={(event) => {
            setRows(event.target.value);
          }}
        />
        <p className="text-muted-foreground text-base">{copy.rowHint}</p>
      </div>
      <Button type="submit" disabled={state.generateDisabled} className="w-fit">
        {copy.generate}
      </Button>
    </form>
  );
}
