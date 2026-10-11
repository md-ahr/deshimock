export type Cell = string | number | boolean | null;

export type Generator = (index: number, seed: number) => Cell;

export type NullableGenerator = (
  index: number,
  seed: number,
  nullable: boolean,
) => Cell;
