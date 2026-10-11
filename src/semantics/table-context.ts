import type { ColumnIr } from "../schema/ir";
import {
  ACCOUNT_TABLE,
  APPOINTMENT_TABLE,
  COMPANY_TABLE,
  CONTENT_TABLE,
  COURSE_TABLE,
  DEPARTMENT_TABLE,
  ENROLLMENT_TABLE,
  LOAN_TABLE,
  NEWS_TABLE,
  ORDER_TABLE,
  PEOPLE_TABLE,
  PRODUCT_TABLE,
  PROJECT_TABLE,
  PROPERTY_TABLE,
  SERVICE_TABLE,
  UNIVERSITY_TABLE,
  WAREHOUSE_TABLE,
} from "./domain-tables";
import type { Semantic } from "./types";

const MEDICINE_TABLE = /(?:^|_)(medicines?|drugs?|pharma(?:_products)?)$/i;

export function classifyByTableContext(
  tableName: string,
  column: ColumnIr,
): Semantic | null {
  const name = column.name.toLowerCase();
  const table = tableName.toLowerCase();

  if (name === "name") {
    if (MEDICINE_TABLE.test(table)) {
      return "generic.medication_name";
    }
    if (COURSE_TABLE.test(table)) {
      return "generic.course_name";
    }
    if (SERVICE_TABLE.test(table)) {
      return "generic.service_name";
    }
    if (PROJECT_TABLE.test(table)) {
      return "generic.project_name";
    }
    if (
      UNIVERSITY_TABLE.test(table) ||
      /hospitals?|clinics?|banks?$/i.test(table)
    ) {
      return "bd.company";
    }
    if (PRODUCT_TABLE.test(table)) {
      return "generic.product_name";
    }
    if (/(?:^|_)(categories?|subjects?|topics?)$/i.test(table)) {
      return "generic.category";
    }
    if (COMPANY_TABLE.test(table)) {
      return "bd.company";
    }
    if (PEOPLE_TABLE.test(table)) {
      return "bd.name";
    }
    if (DEPARTMENT_TABLE.test(table)) {
      return "generic.department";
    }
    if (WAREHOUSE_TABLE.test(table)) {
      return "generic.location";
    }
  }

  if (name === "title") {
    if (PROPERTY_TABLE.test(table)) {
      return "generic.property_title";
    }
    if (NEWS_TABLE.test(table)) {
      return "generic.news_title";
    }
    if (PRODUCT_TABLE.test(table) && !MEDICINE_TABLE.test(table)) {
      return "generic.product_name";
    }
  }

  if (name === "headline" && NEWS_TABLE.test(table)) {
    return "generic.news_title";
  }

  if (name === "status") {
    if (ORDER_TABLE.test(table)) {
      return "generic.status";
    }
    if (ENROLLMENT_TABLE.test(table)) {
      return "generic.enrollment_status";
    }
    if (APPOINTMENT_TABLE.test(table)) {
      return "generic.appointment_status";
    }
    if (LOAN_TABLE.test(table)) {
      return "generic.loan_status";
    }
    if (ACCOUNT_TABLE.test(table)) {
      return "generic.account_status";
    }
    if (CONTENT_TABLE.test(table)) {
      return "generic.content_status";
    }
  }

  if (name === "label" && PRODUCT_TABLE.test(table)) {
    return "generic.product_name";
  }

  return null;
}
