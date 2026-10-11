import { describe, expect, it } from "vitest";

import type { LLMProvider } from "../llm/provider";
import { isWesternName } from "../locale/bd";
import { BD_COMPANIES } from "../generators/bd-data";
import {
  APPOINTMENT_STATUSES,
  COURSE_NAMES,
  ENROLLMENT_STATUSES,
  JOB_DESIGNATIONS,
  LOAN_STATUSES,
  MEDICATION_NAMES,
  NEWS_HEADLINES,
  PRODUCT_NAMES,
  PROPERTY_TITLES,
} from "../generators/domain-data";
import { CONTENT_STATUSES } from "../generators/generic-data";
import { isDummyPlaceholder } from "../generators/realistic-content";

import { parseSchema } from "../schema/parse";
import { createMemoryCache } from "../semantics/cache";
import { columnKey } from "../semantics/classify-heuristic";
import { classifySchema } from "../semantics/classify";

import { generateRun } from "./run";

const noopProvider: LLMProvider = {
  async classifyColumns() {
    return { mappings: {} };
  },
};

function assertNoDummyRows(rows: Record<string, unknown>[]): void {
  for (const row of rows) {
    for (const value of Object.values(row)) {
      if (typeof value === "string") {
        expect(isDummyPlaceholder(value)).toBe(false);
      }
    }
  }
}

describe("domain schemas (BD-local heuristics)", () => {
  it("e-commerce: products, orders, customers", async () => {
    const source = `
        CREATE TABLE customers (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          mobile TEXT NOT NULL,
          district TEXT NOT NULL
        );
        CREATE TABLE products (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          sku TEXT NOT NULL,
          unit_price INTEGER NOT NULL,
          stock INTEGER NOT NULL,
          brand_name TEXT NOT NULL
        );
        CREATE TABLE orders (
          id INTEGER PRIMARY KEY,
          customer_id INTEGER NOT NULL,
          order_no TEXT NOT NULL,
          status TEXT NOT NULL,
          total_amount INTEGER NOT NULL,
          payment_method TEXT NOT NULL
        );
      `;

    const ir = parseSchema(source);
    const { semantics } = await classifySchema(
      noopProvider,
      ir,
      createMemoryCache(),
    );
    expect(semantics.get(columnKey("orders", "payment_method"))).toBe(
      "generic.payment_method",
    );

    const result = await generateRun({
      source,
      rowsPerTable: 3,
      provider: noopProvider,
      seed: 11,
    });

    const product = result.rows.products[0]!;
    expect(PRODUCT_NAMES).toContain(product.name);
    expect(product.sku).toMatch(/^(SKU|PRD|INV|ORD|REF|ITM)-\d+$/);
    expect(product.brand_name).toBeTruthy();
    expect(product.stock).toBeGreaterThan(0);
    expect(product.stock).toBeLessThan(1000);

    const order = result.rows.orders[0]!;
    expect(order.customer_id).toBe(result.rows.customers[0]!.id);
    expect([
      "Pending",
      "Processing",
      "Confirmed",
      "Shipped",
      "Delivered",
      "Cancelled",
    ]).toContain(order.status);
    expect([
      "bKash",
      "Nagad",
      "Rocket",
      "Bank Transfer",
      "Cash on Delivery",
    ]).toContain(order.payment_method);

    assertNoDummyRows(result.rows.customers);
  });

  it("ERP: employees, departments, organizations", async () => {
    const result = await generateRun({
      source: `
        CREATE TABLE organizations (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          district TEXT NOT NULL
        );
        CREATE TABLE departments (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          location TEXT NOT NULL
        );
        CREATE TABLE employees (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          designation TEXT NOT NULL,
          department_id INTEGER NOT NULL,
          salary INTEGER NOT NULL,
          nid TEXT NOT NULL
        );
      `,
      rowsPerTable: 3,
      provider: noopProvider,
      seed: 22,
    });

    const org = result.rows.organizations[0]!;
    expect(BD_COMPANIES).toContain(org.name);

    const dept = result.rows.departments[0]!;
    expect(dept.name).toMatch(/Human Resources|Finance|Engineering|Sales/i);
    expect(dept.location).toMatch(/Dhaka|Chattogram|Sylhet/);

    const employee = result.rows.employees[0]!;
    expect(isWesternName(String(employee.name))).toBe(false);
    expect(JOB_DESIGNATIONS).toContain(employee.designation);
    expect(employee.department_id).toBe(result.rows.departments[0]!.id);
    expect(employee.nid).toMatch(/^\d{10,17}$/);
  });

  it("news: articles with headlines and body", async () => {
    const result = await generateRun({
      source: `
        CREATE TABLE news_articles (
          id INTEGER PRIMARY KEY,
          title TEXT NOT NULL,
          summary TEXT NOT NULL,
          body TEXT NOT NULL,
          status TEXT NOT NULL,
          published_at TEXT NOT NULL
        );
      `,
      rowsPerTable: 3,
      provider: noopProvider,
      seed: 33,
    });

    const article = result.rows.news_articles[0]!;
    const title = String(article.title);
    const summary = String(article.summary);
    const body = String(article.body);
    expect(NEWS_HEADLINES).toContain(title);
    expect(summary).not.toBe(title);
    expect(body.length).toBeGreaterThan(summary.length);
    expect(CONTENT_STATUSES).toContain(article.status);
    expect(article.published_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("inventory: warehouses and stock lines", async () => {
    const result = await generateRun({
      source: `
        CREATE TABLE warehouses (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          address TEXT NOT NULL
        );
        CREATE TABLE inventory_items (
          id INTEGER PRIMARY KEY,
          product_id INTEGER NOT NULL,
          warehouse_id INTEGER NOT NULL,
          quantity INTEGER NOT NULL
        );
        CREATE TABLE products (
          id INTEGER PRIMARY KEY,
          name TEXT NOT NULL
        );
      `,
      rowsPerTable: 3,
      provider: noopProvider,
      seed: 44,
    });

    expect(result.rows.warehouses[0]!.name).toMatch(
      /Gulshan|Banani|Uttara|Dhaka/i,
    );
    expect(result.rows.inventory_items[0]!.product_id).toBe(
      result.rows.products[0]!.id,
    );
    expect(result.rows.inventory_items[0]!.warehouse_id).toBe(
      result.rows.warehouses[0]!.id,
    );
    expect(result.rows.inventory_items[0]!.quantity).toBeGreaterThan(0);
  });

  it("education: students, courses, enrollments", async () => {
    const result = await generateRun({
      source: `
        CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL, mobile TEXT NOT NULL);
        CREATE TABLE courses (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
        CREATE TABLE enrollments (
          id INTEGER PRIMARY KEY,
          student_id INTEGER NOT NULL,
          course_id INTEGER NOT NULL,
          status TEXT NOT NULL
        );
      `,
      rowsPerTable: 3,
      provider: noopProvider,
      seed: 55,
    });
    expect(isWesternName(String(result.rows.students[0]!.name))).toBe(false);
    expect(COURSE_NAMES).toContain(result.rows.courses[0]!.name);
    expect(ENROLLMENT_STATUSES).toContain(result.rows.enrollments[0]!.status);
    expect(result.rows.enrollments[0]!.student_id).toBe(
      result.rows.students[0]!.id,
    );
  });

  it("healthcare: patients, medicines, appointments", async () => {
    const result = await generateRun({
      source: `
        CREATE TABLE patients (id INTEGER PRIMARY KEY, name TEXT NOT NULL, nid TEXT NOT NULL);
        CREATE TABLE medicines (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
        CREATE TABLE appointments (
          id INTEGER PRIMARY KEY,
          patient_id INTEGER NOT NULL,
          status TEXT NOT NULL
        );
      `,
      rowsPerTable: 3,
      provider: noopProvider,
      seed: 66,
    });
    expect(MEDICATION_NAMES).toContain(result.rows.medicines[0]!.name);
    expect(APPOINTMENT_STATUSES).toContain(result.rows.appointments[0]!.status);
    expect(result.rows.appointments[0]!.patient_id).toBe(
      result.rows.patients[0]!.id,
    );
  });

  it("real estate and banking", async () => {
    const result = await generateRun({
      source: `
        CREATE TABLE properties (id INTEGER PRIMARY KEY, title TEXT NOT NULL, district TEXT NOT NULL);
        CREATE TABLE loans (id INTEGER PRIMARY KEY, status TEXT NOT NULL, amount INTEGER NOT NULL);
      `,
      rowsPerTable: 3,
      provider: noopProvider,
      seed: 77,
    });
    expect(PROPERTY_TITLES).toContain(result.rows.properties[0]!.title);
    expect(LOAN_STATUSES).toContain(result.rows.loans[0]!.status);
    expect(result.rows.properties[0]!.district).toBeTruthy();
  });
});
