import type { Semantic } from "./types";

const HEURISTICS: Array<[RegExp, Semantic]> = [
  [/^id$/i, "pk.auto"],

  [
    /(?:^|_)(department|dept)_?(?:name|title|label)(?:$|_)/i,
    "generic.department",
  ],
  [/^(?:department|dept)$/i, "generic.department"],
  [
    /(?:^|_)(location|office_?location|work_?location|workplace|site)(?:$|_)/i,
    "generic.location",
  ],

  [/(?:^|_)(username|user_?handle|login)(?:$|_)/i, "generic.username"],
  [/(?:^|_)(tag_?name|tag)(?:$|_)/i, "generic.tag"],
  [/(?:^|_)(slug)(?:$|_)/i, "generic.slug"],
  [/(?:^|_)(title|headline)(?:$|_)/i, "generic.title"],
  [
    /(?:^|_)(student_?name|patient_?name|doctor_?name|teacher_?name|tenant_?name|driver_?name)(?:$|_)/i,
    "bd.name",
  ],
  [/(?:^|_)(product_?name|item_?name)(?:$|_)/i, "generic.product_name"],
  [/(?:^|_)(course_?name|subject_?name)(?:$|_)/i, "generic.course_name"],
  [/(?:^|_)(property_?title)(?:$|_)/i, "generic.property_title"],
  [/(?:^|_)(project_?name)(?:$|_)/i, "generic.project_name"],
  [/(?:^|_)(service_?name)(?:$|_)/i, "generic.service_name"],
  [
    /(?:^|_)(plate_?no|vehicle_?reg|registration_?no|reg_?no)(?:$|_)/i,
    "generic.vehicle_reg",
  ],
  [/(?:^|_)(category_?name)(?:$|_)/i, "generic.category"],
  [/(?:^|_)(brand_?name)(?:$|_)/i, "generic.brand"],
  [
    /(?:^|_)(designation|job_?title|position|job_?role)(?:$|_)/i,
    "generic.designation",
  ],
  [
    /(?:^|_)(company_?name|org_?name|organization_?name|vendor_?name|supplier_?name|business_?name)(?:$|_)/i,
    "bd.company",
  ],
  [/(?:^|_)(body|article_?body|html_?body)(?:$|_)/i, "generic.article_body"],
  [
    /(?:^|_)(description|summary|excerpt|content|comment_?text|review_?text|bio|details|message|notes)(?:$|_)/i,
    "generic.paragraph",
  ],
  [/(?:^|_)(payment_?method|pay_?method)(?:$|_)/i, "generic.payment_method"],
  [
    /(?:^|_)(quantity|qty|stock|units_?on_?hand|on_?hand)(?:$|_)/i,
    "generic.quantity",
  ],
  [/(?:^|_)(country|nation)(?:$|_)/i, "bd.country"],
  [/(?:^|_)(currency|curr)(?:$|_)/i, "bd.currency"],
  [/(?:^|_)(full_?name|name|employee_?name)(?:$|_)/i, "bd.name"],
  [/(?:^|_)(mobile|phone|cell|contact)(?:$|_)/i, "bd.mobile"],
  [/(?:^|_)(nid|national_?id)(?:$|_)/i, "bd.nid"],
  [/(?:^|_)(district|zila)(?:$|_)/i, "bd.district"],
  [/(?:^|_)(division|bibhag)(?:$|_)/i, "bd.division"],
  [/(?:^|_)(thana|upazila)(?:$|_)/i, "bd.thana"],
  [/(?:^|_)(address|addr)(?:$|_)/i, "bd.address"],
  [/(?:^|_)(postcode|postal_?code|zip)(?:$|_)/i, "bd.postcode"],

  [/(?:^|_)(salary|wage|income)(?:$|_)/i, "bdt.salary"],
  [/(?:^|_)(amount|price|cost|total)(?:$|_)/i, "bdt.amount"],

  [/(?:^|_)(email|e_?mail)(?:$|_)/i, "bd.email"],
  [/(?:^|_)(status|state)(?:$|_)/i, "generic.status"],
  [
    /(?:^|_)(sku|barcode|isbn|serial_no|product_code|item_code|order_code|batch_?no|lot_?no|style_?no|mr_?no|patient_?no|account_?no)(?:$|_)/i,
    "generic.code",
  ],
  [/^(?:code|ref_no|reference_no)$/i, "generic.code"],
  [/(?:^|_)(city|town)(?:$|_)/i, "bd.district"],
  [
    /(?:^|_)(order_?no|invoice_?no|bill_?no|tracking_?no|waybill_?no)(?:$|_)/i,
    "generic.code",
  ],
  [/(?:^|_)(url|website|link)(?:$|_)/i, "generic.url"],
  [
    /(?:^|_)(created_?at|updated_?at|published_?at|deleted_?at|timestamp)(?:$|_)/i,
    "generic.timestamp",
  ],
  [/(?:^|_)(date|dob|birth_?date)(?:$|_)/i, "generic.date"],
  [/(?:^|_)(is_|has_|can_)/i, "generic.bool"],
  [/(?:^|_)(uuid|guid)(?:$|_)/i, "generic.uuid"],

  [/_id$/i, "fk.reference"],
];

export function classifyByHeuristic(column: string): Semantic | null {
  for (const [pattern, semantic] of HEURISTICS) {
    if (pattern.test(column)) return semantic;
  }
  return null;
}

export function classifyByType(dataType: string): Semantic | null {
  const t = dataType.toLowerCase();
  if (t.includes("int")) return "generic.int";
  if (t.includes("bool")) return "generic.bool";
  if (t.includes("uuid")) return "generic.uuid";
  if (t.includes("timestamp")) return "generic.timestamp";
  if (t.includes("date")) return "generic.date";
  if (
    t.includes("decimal") ||
    t.includes("numeric") ||
    t.includes("float") ||
    t.includes("double")
  ) {
    return "generic.float";
  }
  if (t.includes("text") || t.includes("varchar") || t.includes("character")) {
    return "generic.text";
  }
  return null;
}
