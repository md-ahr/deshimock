import { describe, expect, it } from "vitest";

import type { LLMProvider } from "../llm/provider";
import { isWesternName } from "../locale/bd";

import { isDummyPlaceholder } from "../generators/realistic-content";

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

const blogSource = `
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL,
    email TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE posts (
    id INTEGER PRIMARY KEY,
    author_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    body TEXT NOT NULL,
    status TEXT NOT NULL,
    view_count INTEGER NOT NULL,
    published_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE comments (
    id INTEGER PRIMARY KEY,
    post_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE tags (
    id INTEGER PRIMARY KEY,
    tag_name TEXT NOT NULL
  );
  CREATE TABLE post_tags (
    post_id INTEGER NOT NULL,
    tag_id INTEGER NOT NULL,
    PRIMARY KEY (post_id, tag_id)
  );
`;

it("generates blog-shaped data with valid FKs and distinct columns", async () => {
  const result = await generateRun({
    source: blogSource,
    rowsPerTable: 5,
    provider: noopProvider,
    seed: 8080,
  });

  const user = result.rows.users[0]!;
  expect(user.username).toMatch(/^[a-z0-9_]+$/i);
  expect(user.username).not.toContain("meeting");

  const post = result.rows.posts[0]!;
  expect(post.author_id).toBe(user.id);
  expect(post.title).not.toBe(post.body);
  expect(post.slug).not.toMatch(/\s/);
  expect([
    "Draft",
    "Published",
    "Archived",
    "Scheduled",
    "Pending Review",
  ]).toContain(post.status);
  expect(post.published_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);

  const comment = result.rows.comments[0]!;
  expect(comment.post_id).toBe(result.rows.posts[0]!.id);
  expect(comment.user_id).toBe(user.id);

  expect(result.rows.tags[0]!.tag_name).not.toMatch(/\s{2,}/);
  expect(result.rows.tags[0]!.tag_name).not.toBe("Liton Biswas");
});

it("never leaves dummy placeholders in generated string cells", async () => {
  const provider: LLMProvider = {
    async classifyColumns(columns) {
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
    source: `
      CREATE TABLE departments (
        id INTEGER PRIMARY KEY,
        department_name TEXT NOT NULL,
        location TEXT NOT NULL,
        notes TEXT,
        email TEXT NOT NULL,
        website TEXT NOT NULL
      );
    `,
    rowsPerTable: 25,
    provider,
    seed: 2024,
  });

  for (const row of result.rows.departments) {
    for (const value of Object.values(row)) {
      if (typeof value === "string") {
        expect(isDummyPlaceholder(value)).toBe(false);
      }
    }
  }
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
