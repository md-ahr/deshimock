import type { ColumnIr, SchemaIr } from "./ir";

const FK_ALIASES: Record<string, string> = {
  author: "users",
  user: "users",
  post: "posts",
  tag: "tags",
  category: "categories",
  product: "products",
  customer: "customers",
  client: "customers",
  order: "orders",
  employee: "employees",
  department: "departments",
  supplier: "suppliers",
  vendor: "vendors",
  warehouse: "warehouses",
  brand: "brands",
  invoice: "invoices",
  payment: "payments",
  shipment: "shipments",
  variant: "product_variants",
  parent: "categories",
  manager: "employees",
  supervisor: "employees",
  organization: "organizations",
  company: "companies",
  member: "members",
  article: "articles",
  news: "news_articles",
  student: "students",
  teacher: "teachers",
  patient: "patients",
  doctor: "doctors",
  course: "courses",
  property: "properties",
  tenant: "tenants",
  landlord: "landlords",
  driver: "drivers",
  vehicle: "vehicles",
  medicine: "medicines",
  hospital: "hospitals",
  clinic: "clinics",
  bank: "banks",
  branch: "branches",
  account: "accounts",
  loan: "loans",
  project: "projects",
  beneficiary: "beneficiaries",
  enrollment: "enrollments",
  appointment: "appointments",
  prescription: "prescriptions",
  university: "universities",
  college: "colleges",
  school: "schools",
  store: "stores",
  outlet: "outlets",
  batch: "batches",
  class: "classes",
  section: "sections",
  room: "rooms",
  bed: "beds",
  ticket: "tickets",
  event: "events",
  campaign: "campaigns",
  lead: "leads",
  opportunity: "opportunities",
};

function parentTableCandidates(
  base: string,
  tableNames: Set<string>,
): string[] {
  const fromAlias = FK_ALIASES[base];
  const candidates = [
    fromAlias,
    base,
    `${base}s`,
    `${base}es`,
    base.endsWith("y") ? `${base.slice(0, -1)}ies` : null,
  ].filter((value): value is string => Boolean(value));

  return candidates.filter((name) => tableNames.has(name));
}

function inferReference(
  columnName: string,
  tableNames: Set<string>,
): ColumnIr["references"] {
  const lower = columnName.toLowerCase();
  if (!lower.endsWith("_id") || lower === "id") {
    return null;
  }

  const base = lower.slice(0, -3);
  const parents = parentTableCandidates(base, tableNames);
  const table = parents[0];
  if (!table) {
    return null;
  }

  return { table, column: "id" };
}

export function inferForeignKeys(schema: SchemaIr): SchemaIr {
  const tableNames = new Set(schema.tables.map((table) => table.name));

  return {
    tables: schema.tables.map((table) => ({
      ...table,
      columns: table.columns.map((column) => {
        if (column.references || column.primaryKey) {
          return column;
        }
        const inferred = inferReference(column.name, tableNames);
        if (!inferred) {
          return column;
        }
        return { ...column, references: inferred };
      }),
    })),
  };
}
