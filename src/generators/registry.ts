import type { Semantic } from "../semantics/types";

import * as bd from "./bd";
import * as currency from "./currency";
import * as domain from "./domain";
import * as generic from "./generic";
import type { Generator } from "./types";

export const generators: Record<Semantic, Generator> = {
  "bd.name": bd.generateBdName,
  "bd.name_bn": bd.generateBdNameBn,
  "bd.mobile": bd.generateBdMobile,
  "bd.mobile_intl": bd.generateBdMobileIntl,
  "bd.nid": bd.generateBdNid,
  "bd.district": bd.generateBdDistrict,
  "bd.division": bd.generateBdDivision,
  "bd.thana": bd.generateBdThana,
  "bd.address": bd.generateBdAddress,
  "bd.postcode": bd.generateBdPostcode,
  "bd.email": bd.generateBdEmail,
  "bd.company": bd.generateBdCompany,
  "bd.country": () => domain.generateBdCountry(),
  "bd.currency": () => domain.generateBdCurrency(),

  "bdt.amount": currency.generateBdtAmount,
  "bdt.salary": currency.generateBdtSalary,

  "generic.department": generic.generateGenericDepartment,
  "generic.location": generic.generateGenericLocation,
  "generic.username": generic.generateGenericUsername,
  "generic.title": generic.generateGenericTitle,
  "generic.slug": generic.generateGenericSlug,
  "generic.tag": generic.generateGenericTag,
  "generic.content_status": generic.generateGenericContentStatus,
  "generic.status": generic.generateGenericStatus,
  "generic.code": generic.generateGenericCode,
  "generic.product_name": domain.generateProductName,
  "generic.category": domain.generateCategoryName,
  "generic.brand": domain.generateBrandName,
  "generic.designation": domain.generateDesignation,
  "generic.news_title": domain.generateNewsTitle,
  "generic.paragraph": domain.generateParagraph,
  "generic.article_body": domain.generateArticleBody,
  "generic.course_name": domain.generateCourseName,
  "generic.property_title": domain.generatePropertyTitle,
  "generic.project_name": domain.generateProjectName,
  "generic.service_name": domain.generateServiceName,
  "generic.medication_name": domain.generateMedicationName,
  "generic.vehicle_reg": domain.generateVehicleReg,
  "generic.appointment_status": domain.generateAppointmentStatus,
  "generic.enrollment_status": domain.generateEnrollmentStatus,
  "generic.account_status": domain.generateAccountStatus,
  "generic.loan_status": domain.generateLoanStatus,
  "generic.payment_method": domain.generatePaymentMethod,
  "generic.quantity": domain.generateQuantity,
  "generic.text": generic.generateGenericText,
  "generic.int": generic.generateGenericInt,
  "generic.float": generic.generateGenericFloat,
  "generic.bool": generic.generateGenericBool,
  "generic.uuid": generic.generateGenericUuid,
  "generic.timestamp": generic.generateGenericTimestamp,
  "generic.date": generic.generateGenericDate,
  "generic.email": generic.generateGenericEmail,
  "generic.url": generic.generateGenericUrl,

  "fk.reference": () => {
    throw new Error("FK handled by relations/keys.ts");
  },
  "pk.auto": () => {
    throw new Error("PK handled by relations/keys.ts");
  },
};

export function getGenerator(semantic: Semantic): Generator {
  const gen = generators[semantic];
  if (!gen) {
    throw new Error(`No generator for semantic: ${semantic}`);
  }
  return gen;
}
