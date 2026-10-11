import { describe, expect, it } from "vitest";

import type { LLMProvider } from "../llm/provider";
import { isWesternName } from "../locale/bd";

import { generateRun } from "./run";

const source = `
  CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT NOT NULL, mobile TEXT NOT NULL);
  CREATE TABLE payroll_items (
    id INTEGER PRIMARY KEY,
    employee_id INTEGER NOT NULL REFERENCES employees(id)
  );
`;

const noopProvider: LLMProvider = {
  async classifyColumns() {
    return { mappings: {} };
  },
};

it("assigns foreign keys from parent primary keys", async () => {
  const result = await generateRun({
    source,
    rowsPerTable: 1,
    provider: noopProvider,
    seed: 7,
  });
  expect(result.rows.payroll_items[0]!.employee_id).toBe(
    result.rows.employees[0]!.id,
  );
  expect(result.csv.employees).toMatch(/01[789]\d{8}/);
});

it("produces Bangladesh locale fields from heuristics", async () => {
  const result = await generateRun({
    source: `CREATE TABLE employees (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      mobile TEXT NOT NULL,
      district TEXT NOT NULL,
      home_address TEXT NOT NULL,
      salary INTEGER NOT NULL
    );`,
    rowsPerTable: 1,
    provider: noopProvider,
    seed: 99,
  });

  const row = result.rows.employees[0]!;
  expect(isWesternName(String(row.name))).toBe(false);
  expect(row.mobile).toMatch(/^01[789]\d{8}$/);
  expect(row.district).toBeTruthy();
  expect(row.home_address).toMatch(/House|Road|Dhaka/i);
  expect(typeof row.salary).toBe("number");
});

it("generates many rows without LLM row calls", async () => {
  let classifyCalls = 0;
  const provider: LLMProvider = {
    async classifyColumns(columns) {
      classifyCalls += 1;
      return {
        mappings: Object.fromEntries(
          columns.map((entry) => [
            `${entry.table}.${entry.column}`,
            "generic.text",
          ]),
        ),
      };
    },
  };

  const result = await generateRun({
    source: `CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT NOT NULL);`,
    rowsPerTable: 52,
    provider,
    seed: 1,
  });

  expect(classifyCalls).toBe(0);
  expect(result.rows.items).toHaveLength(52);
});

it("is deterministic for the same seed", async () => {
  const first = await generateRun({
    source: `CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT NOT NULL);`,
    rowsPerTable: 5,
    provider: noopProvider,
    seed: 4242,
  });
  const second = await generateRun({
    source: `CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT NOT NULL);`,
    rowsPerTable: 5,
    provider: noopProvider,
    seed: 4242,
  });
  expect(first.json).toBe(second.json);
});

describe("generateRun performance", () => {
  it("generates 10k rows in under five seconds", async () => {
    const started = performance.now();
    await generateRun({
      source: `CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT NOT NULL);`,
      rowsPerTable: 10_000,
      provider: noopProvider,
      seed: 1,
    });
    expect(performance.now() - started).toBeLessThan(5000);
  });
});
