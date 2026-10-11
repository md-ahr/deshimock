/** Table-name patterns for domain-aware column classification. */

export const PRODUCT_TABLE =
  /(?:^|_)(products?|items?|inventory(?:_items)?|skus?|catalog(?:_items)?|menu_?items?|medicines?|drugs?|pharma(?:_products)?)$/i;

export const CATEGORY_TABLE =
  /(?:^|_)(categories?|product_?categories|subjects?|topics?)$/i;

export const COMPANY_TABLE =
  /(?:^|_)(companies|organizations?|orgs?|suppliers?|vendors?|partners?|hospitals?|clinics?|banks?|insurers?|ngos?|factories?|manufacturers?)$/i;

export const PEOPLE_TABLE =
  /(?:^|_)(employees?|staff|customers?|clients?|members?|users?|contacts?|patients?|doctors?|nurses?|students?|teachers?|instructors?|drivers?|tenants?|landlords?|beneficiaries?|leads?|applicants?|candidates?|guards?|agents?)$/i;

export const NEWS_TABLE =
  /(?:^|_)(news(?:_articles)?|articles?|stories|headlines|press_?releases?)$/i;

export const ORDER_TABLE =
  /(?:^|_)(orders?|invoices?|payments?|shipments?|purchases?|sales?|transactions?|receipts?)$/i;

export const WAREHOUSE_TABLE =
  /(?:^|_)(warehouses?|stores?|branches?|outlets?|depots?|godowns?)$/i;

export const COURSE_TABLE =
  /(?:^|_)(courses?|programs?|curricula|batches?|classes?)$/i;

export const PROPERTY_TABLE =
  /(?:^|_)(properties?|listings?|flats?|apartments?|plots?|lands?)$/i;

export const PROJECT_TABLE =
  /(?:^|_)(projects?|schemes?|initiatives?|grants?|campaigns?)$/i;

export const SERVICE_TABLE =
  /(?:^|_)(services?|treatments?|procedures?|packages?|plans?)$/i;

export const VEHICLE_TABLE = /(?:^|_)(vehicles?|trucks?|fleets?|buses?)$/i;

export const CONTENT_TABLE =
  /(?:^|_)(posts?|articles?|pages?|blogs?|comments?|news|tickets?|events?)$/i;

export const APPOINTMENT_TABLE =
  /(?:^|_)(appointments?|admissions?|consultations?|visits?|bookings?|reservations?)$/i;

export const ENROLLMENT_TABLE =
  /(?:^|_)(enrollments?|registrations?|admissions?)$/i;

export const LOAN_TABLE = /(?:^|_)(loans?|mortgages?|credit_?lines?)$/i;

export const ACCOUNT_TABLE = /(?:^|_)(accounts?|ledgers?|wallets?)$/i;

export const DEPARTMENT_TABLE = /(?:^|_)departments?$/i;

export const UNIVERSITY_TABLE =
  /(?:^|_)(universities|colleges|schools|institutes?|campuses)$/i;
