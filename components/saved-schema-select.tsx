"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { copy } from "@/src/config/copy";
import {
  savedSchemaItems,
  savedSchemaLabel,
  type SavedSchemaOption,
} from "@/src/ui/saved-schemas";

export function SavedSchemaSelect(props: {
  id: string;
  value: string;
  options: SavedSchemaOption[];
  onPick: (id: string) => void;
  loading?: boolean;
}) {
  if (props.loading) {
    return (
      <div id={props.id} aria-busy="true">
        <Skeleton
          aria-hidden
          className="h-9 w-full motion-reduce:animate-none"
        />
      </div>
    );
  }

  const empty = props.options.length === 0;
  const placeholder = empty ? copy.savedSchemasEmpty : copy.savedSchemaPick;
  const items = savedSchemaItems(props.options);

  return (
    <Select
      value={props.value === "" ? null : props.value}
      onValueChange={(next) => {
        props.onPick(next ?? "");
      }}
      disabled={empty}
      items={items}
    >
      <SelectTrigger
        id={props.id}
        size="default"
        className="bg-card h-9 w-full min-w-0 justify-between gap-2 px-3"
      >
        <SelectValue
          placeholder={placeholder}
          className="min-w-0 truncate font-medium"
        >
          {(value: string | null) => {
            if (!value) {
              return placeholder;
            }
            return savedSchemaLabel(props.options, value) || placeholder;
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        align="start"
        side="bottom"
        sideOffset={4}
        alignItemWithTrigger={false}
        className="min-w-(--anchor-width)"
      >
        {props.options.map((row) => (
          <SelectItem key={row.id} value={row.id} className="pr-8">
            <span className="block min-w-0 truncate">{row.schemaName}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
