import { copy } from "../config/copy";
import { DISTRICTS } from "../locale/districts";
import { routes } from "../config/routes";

const employees = {
  columns: [
    "id",
    "name",
    "mobile",
    "district",
    "nid",
    "salary",
    "notes",
  ] as const,
  rows: [
    {
      id: 1,
      name: "Fatema Akter",
      mobile: "01712345678",
      district: "Dhaka",
      nid: "1234567890",
      salary: 45000,
      notes: null,
    },
    {
      id: 2,
      name: "Mohammad Abdullah Al Faruque Chowdhury",
      mobile: "01812345678",
      district: "Chattogram",
      nid: "1234567890123",
      salary: 62000,
      notes: null,
    },
    {
      id: 3,
      name: "Nusrat Jahan",
      mobile: "+8801712345678",
      district: "Sylhet",
      nid: "1234567890",
      salary: 38000,
      notes: "House 12, Road 4, Dhanmondi",
    },
  ],
};

const payroll = {
  columns: ["id", "employee_id", "amount"] as const,
  rows: [
    { id: 1, employee_id: 1, amount: 45000 },
    { id: 2, employee_id: 2, amount: 62000 },
  ],
};

export const marketingSample = {
  employees,
  payroll,
  sql: `CREATE TABLE employees (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  district TEXT NOT NULL,
  nid TEXT NOT NULL,
  salary INTEGER NOT NULL,
  notes TEXT
);

CREATE TABLE payroll_items (
  id INTEGER PRIMARY KEY,
  employee_id INTEGER NOT NULL REFERENCES employees(id),
  amount INTEGER NOT NULL
);`,
  prisma: `model employees {
  id            Int             @id
  name          String
  mobile        String
  district      String
  nid           String
  salary        Int
  notes         String?
  payroll_items payroll_items[]
}

model payroll_items {
  id          Int       @id
  employee_id Int
  amount      Int
  employees   employees @relation(fields: [employee_id], references: [id])
}`,
  insert: `INSERT INTO employees (id, name, mobile, district, nid, salary, notes) VALUES
(1, 'Fatema Akter', '01712345678', 'Dhaka', '1234567890', 45000, NULL);`,
  json: `[{"id":1,"name":"Fatema Akter","mobile":"01712345678","district":"Dhaka","nid":"1234567890","salary":45000,"notes":null}]`,
  csv: `id,name,mobile,district,nid,salary,notes
1,Fatema Akter,01712345678,Dhaka,1234567890,45000,
3,Nusrat Jahan,+8801712345678,Sylhet,1234567890,38000,"House 12, Road 4, Dhanmondi"`,
};

export function marketingHeroCta(signedIn: boolean): {
  href: string;
  label: string;
} {
  if (signedIn) {
    return { href: routes.workbench, label: copy.openWorkbench };
  }
  return { href: routes.workbench, label: copy.marketingHeroCta };
}

export function marketingCtas(signedIn: boolean): {
  primary: { href: string; label: string } | null;
  secondary: { href: string; label: string } | null;
} {
  if (signedIn) {
    return {
      primary: null,
      secondary: null,
    };
  }
  return {
    primary: { href: routes.signup, label: copy.signUpTitle },
    secondary: { href: routes.login, label: copy.signInTitle },
  };
}

export function marketingCopyright(year = new Date().getFullYear()): string {
  return `© ${year} ${copy.productName}`;
}

export type MarketingSocialIcon =
  "github" | "facebook" | "linkedin" | "twitter";

export type MarketingFooterLink = {
  href: string;
  label: string;
  external?: true;
  icon?: MarketingSocialIcon;
};

export function marketingFooter(signedIn: boolean): {
  blurb: string;
  account: MarketingFooterLink[];
  social: MarketingFooterLink[];
} {
  return {
    blurb: copy.marketingFooterBlurb,
    account: signedIn
      ? [
          { href: routes.history, label: copy.historyTitle },
          { href: routes.profile, label: copy.profileTitle },
          { href: routes.settings, label: copy.settingsTitle },
        ]
      : [
          { href: routes.signup, label: copy.signUpTitle },
          { href: routes.login, label: copy.signInTitle },
          { href: routes.forgotPassword, label: copy.forgotPassword },
        ],
    social: [
      {
        href: "https://www.github.com/md-ahr",
        label: copy.github,
        icon: "github",
        external: true,
      },
      {
        href: "https://www.facebook.com/ahr.dev",
        label: copy.facebook,
        icon: "facebook",
        external: true,
      },
      {
        href: "https://www.linkedin.com/in/abdul-halim123",
        label: copy.linkedin,
        icon: "linkedin",
        external: true,
      },
      {
        href: "https://x.com/halim69296772",
        label: copy.twitter,
        icon: "twitter",
        external: true,
      },
    ],
  };
}

export function marketingLimits(): {
  trust: string;
  reset: string;
  specs: readonly string[];
} {
  return {
    trust: copy.marketingTrust,
    reset: copy.quotaReset,
    specs: [copy.rowHint, copy.tableHint, copy.oneRun, copy.marketingQuota],
  };
}

export function marketingPoints(): { title: string; body: string }[] {
  return [
    {
      title: copy.marketingPointLocaleTitle,
      body: copy.marketingPointLocaleBody,
    },
    {
      title: copy.marketingPointParseTitle,
      body: copy.marketingPointParseBody,
    },
    {
      title: copy.marketingPointKeysTitle,
      body: copy.marketingPointKeysBody,
    },
    {
      title: copy.marketingPointExportTitle,
      body: copy.marketingPointExportBody,
    },
  ];
}

export function marketingStats(): { value: string; label: string }[] {
  return [
    {
      value: String(DISTRICTS.length),
      label: copy.marketingStatsDistricts,
    },
    { value: "3", label: copy.marketingStatsFormats },
    { value: "8", label: copy.marketingStatsTables },
    { value: "20", label: copy.marketingStatsRuns },
  ];
}
