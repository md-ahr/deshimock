import { expect, it } from "vitest";

import {
  maxModelOutputTokens,
  mergeModelRow,
  modelPayloadColumns,
  modelPayloadJson,
} from "./model-payload";
import { modelRowChunks } from "../config/model-budget";
import type { TableIr } from "../schema/ir";

const employees: TableIr = {
  name: "employees",
  columns: [
    {
      name: "id",
      dataType: "int",
      nullable: false,
      primaryKey: true,
      references: null,
    },
    {
      name: "name",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
    {
      name: "mobile",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
  ],
};

it("sends only creative text columns to the model", () => {
  const cols = modelPayloadColumns(employees);
  expect(cols.map((c) => c.name)).toEqual(["name"]);
  const payload = JSON.parse(modelPayloadJson(employees, 3));
  expect(payload.columns).toEqual([
    { name: "name", dataType: "text", nullable: false },
  ]);
  expect(payload.rows).toBe(3);
  expect(payload.parentKeys).toBeUndefined();
  expect(payload.localeFormats).toBeUndefined();
});

it("uses larger row chunks when the model payload is small", () => {
  expect(modelRowChunks(52, 1)).toEqual([52]);
  expect(modelRowChunks(100, 1)).toEqual([100]);
});

it("scales max output tokens with rows and column count", () => {
  expect(maxModelOutputTokens(1, 1)).toBeLessThan(8192);
  expect(maxModelOutputTokens(100, 8)).toBe(8192);
});

const posts: TableIr = {
  name: "posts",
  columns: [
    {
      name: "post_id",
      dataType: "int",
      nullable: false,
      primaryKey: true,
      references: null,
    },
    {
      name: "title",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
    {
      name: "content",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
    {
      name: "status",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
  ],
};

it("omits long-form text from the model payload and fills it locally", () => {
  expect(modelPayloadColumns(posts).map((column) => column.name)).toEqual([
    "title",
  ]);
  const row = mergeModelRow(posts, { title: "Ramadan bazar update" }, 2);
  expect(row.title).toBe("Ramadan bazar update");
  expect(row.status).toBe("Delivered");
  expect(typeof row.content).toBe("string");
  expect(String(row.content).length).toBeGreaterThan(10);
  expect(String(row.content).length).toBeLessThan(240);
});

const users: TableIr = {
  name: "users",
  columns: [
    {
      name: "user_id",
      dataType: "int",
      nullable: false,
      primaryKey: true,
      references: null,
    },
    {
      name: "username",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
    {
      name: "email",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
    {
      name: "password_hash",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
  ],
};

it("omits email and password hash from the model payload", () => {
  expect(modelPayloadColumns(users).map((column) => column.name)).toEqual([
    "username",
  ]);
  const row = mergeModelRow(users, { username: "fatema_bd" }, 0);
  expect(row.email).toMatch(/@/);
  expect(row.password_hash).toMatch(/^\$2[aby]\$/);
});

const customers: TableIr = {
  name: "customers",
  columns: [
    {
      name: "customer_id",
      dataType: "int",
      nullable: false,
      primaryKey: true,
      references: null,
    },
    {
      name: "first_name",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
    {
      name: "last_name",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
    {
      name: "email",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
  ],
};

it("fills customer name parts locally so ecommerce schemas need fewer model calls", () => {
  expect(modelPayloadColumns(customers)).toEqual([]);
  const row = mergeModelRow(customers, {}, 0);
  expect(row.first_name).toBe("Fatema");
  expect(row.last_name).toBe("Akter");
  expect(row.email).toMatch(/@/);
});

const orders: TableIr = {
  name: "orders",
  columns: [
    {
      name: "order_id",
      dataType: "int",
      nullable: false,
      primaryKey: true,
      references: null,
    },
    {
      name: "status",
      dataType: "text",
      nullable: false,
      primaryKey: false,
      references: null,
    },
  ],
};

it("fills order status locally", () => {
  expect(modelPayloadColumns(orders)).toEqual([]);
  expect(mergeModelRow(orders, {}, 1).status).toBe("Shipped");
});
