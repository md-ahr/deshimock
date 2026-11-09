import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

import { copy } from "../config/copy";
import { routes } from "../config/routes";
import {
  marketingCtas,
  marketingHeroCta,
  marketingFooter,
  marketingLimits,
  marketingPoints,
  marketingSample,
  marketingStats,
} from "./marketing";

it("uses Bangladesh fixture rows and account CTAs", () => {
  expect(marketingSample.employees.rows).toHaveLength(3);
  expect(marketingSample.employees.rows[0]).toMatchObject({
    id: 1,
    name: "Fatema Akter",
    mobile: "01712345678",
    district: "Dhaka",
    nid: "1234567890",
    salary: 45000,
    notes: null,
  });
  expect(marketingSample.employees.rows[1]).toMatchObject({
    name: "Mohammad Abdullah Al Faruque Chowdhury",
    mobile: "01812345678",
    district: "Chattogram",
  });
  expect(marketingSample.employees.rows[2]).toMatchObject({
    mobile: "+8801712345678",
    district: "Sylhet",
    notes: "House 12, Road 4, Dhanmondi",
  });
  expect(marketingSample.payroll.rows[0]?.employee_id).toBe(1);
  expect(marketingSample.sql).toContain("CREATE TABLE employees");
  expect(marketingSample.sql).toContain("CREATE TABLE payroll_items");
  expect(marketingSample.prisma).toContain("model employees");
  expect(marketingSample.insert).toContain("Fatema Akter");
  expect(marketingSample.json).toContain("01712345678");
  expect(marketingSample.csv).toContain('"House 12, Road 4, Dhanmondi"');
  expect(marketingCtas(false)).toEqual({
    primary: { href: routes.signup, label: copy.signUpTitle },
    secondary: { href: routes.login, label: copy.signInTitle },
  });
  expect(marketingCtas(true)).toEqual({
    primary: null,
    secondary: null,
  });
  expect(marketingHeroCta(false)).toEqual({
    href: routes.workbench,
    label: copy.marketingHeroCta,
  });
  expect(marketingHeroCta(true)).toEqual({
    href: routes.workbench,
    label: copy.openWorkbench,
  });
  expect(marketingFooter(false)).toEqual({
    blurb: copy.marketingFooterBlurb,
    account: [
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
  });
  expect(marketingFooter(true).account).toEqual([
    { href: routes.history, label: copy.historyTitle },
    { href: routes.profile, label: copy.profileTitle },
    { href: routes.settings, label: copy.settingsTitle },
  ]);
  expect(marketingLimits()).toEqual({
    trust: copy.marketingTrust,
    reset: copy.quotaReset,
    specs: [copy.rowHint, copy.tableHint, copy.oneRun, copy.marketingQuota],
  });
  expect(marketingPoints()).toHaveLength(4);
  expect(marketingPoints()[0]?.title).toBe(copy.marketingPointLocaleTitle);
  expect(marketingStats().map((item) => item.value)).toEqual([
    "64",
    "3",
    "8",
    "20",
  ]);
});

it("keeps session reads off the page and mounts marketing on /", () => {
  const page = readFileSync("app/page.tsx", "utf8");
  const generate = readFileSync("app/generate/page.tsx", "utf8");
  const session = readFileSync("src/ui/marketing-session.cached.ts", "utf8");
  const marketingPage = readFileSync("components/marketing-page.tsx", "utf8");
  const demo = readFileSync("components/marketing-demo.tsx", "utf8");
  const header = readFileSync("components/marketing-header.tsx", "utf8");
  const auth = readFileSync("components/auth-form.tsx", "utf8");
  const history = readFileSync("components/history-table.tsx", "utf8");
  expect(page).toContain("<MarketingPage");
  expect(page).not.toContain("SchemaForm");
  expect(page).not.toContain("cookies(");
  expect(generate).toContain("WorkbenchColumns");
  expect(generate).not.toContain("SchemaForm");
  expect(generate).not.toContain("cookies(");
  expect(session).toContain('"use cache: private"');
  expect(marketingPage).toContain("hasSignedInSession");
  expect(marketingPage).toContain("Suspense");
  expect(marketingPage).not.toContain("use client");
  expect(marketingPage).toContain("MarketingLimits");
  expect(marketingPage).not.toContain("lg:grid-cols-5");
  expect(marketingPage).toContain("MarketingScreenshot");
  expect(marketingPage).not.toContain('from "next/image"');
  const screenshot = readFileSync(
    "components/marketing-screenshot.tsx",
    "utf8",
  );
  expect(screenshot).toContain("hue-rotate-180");
  expect(screenshot).toContain("dark:invert-0");
  expect(screenshot).not.toContain("lightSrc");
  expect(screenshot).not.toContain("lightFallback");
  expect(marketingPage).toContain("marketing-product-dark.jpg");
  expect(marketingPage).toContain("marketing-locale-dark.jpg");
  expect(marketingPage).toContain("marketing-flow.jpg");
  expect(marketingPage).not.toContain("ThemeShot");
  // expect(marketingPage).not.toContain("marketing-product-dark");
  // expect(marketingPage).not.toContain("marketing-locale-dark");
  expect(marketingPage).not.toContain("hover:border");
  // expect(marketingPage).toContain("text-4xl");
  expect(marketingPage).toContain("text-5xl");
  expect(marketingPage).toContain("tracking-tight");
  expect(marketingPage).toContain("<MarketingDemo");
  const heroDemo = marketingPage.indexOf("<MarketingDemo");
  const how = marketingPage.indexOf("marketingHow");
  const downloads = marketingPage.indexOf("marketingDownloads");
  const why = marketingPage.indexOf("<MarketingWhy");
  const stats = marketingPage.indexOf("<MarketingStats");
  const limitsSection = marketingPage.indexOf("<MarketingLimits");
  const demoSection = marketingPage.indexOf("<MarketingDemo");
  expect(heroDemo).toBeGreaterThan(-1);
  expect(marketingPage.match(/<MarketingDemo/g)).toHaveLength(1);
  expect(stats).toBeGreaterThan(demoSection);
  expect(how).toBeGreaterThan(stats);
  expect(how).toBeLessThan(downloads);
  expect(downloads).toBeLessThan(why);
  expect(why).toBeLessThan(limitsSection);
  expect(demo).toContain("use client");
  expect(demo).toContain("copySchema");
  expect(demo).toContain("marketingSql");
  expect(demo).toContain("bg-card");
  expect(header).not.toContain("QuotaStatus");
  expect(header).not.toContain("headerNavItems");
  expect(header).not.toContain("openWorkbench");
  expect(header).toContain("marketingCtas");
  expect(header).toContain("Button");
  expect(marketingPage).toContain("MarketingFooter");
  const footer = readFileSync("components/marketing-footer.tsx", "utf8");
  expect(footer).toContain("facebook");
  expect(footer).toContain("linkedin");
  expect(footer).toContain("twitter");
  expect(footer).toContain("github");
  expect(footer).toContain("grid-cols-2");
  expect(auth).toContain("routes.workbench");
  expect(history).toContain("routes.workbench");
});
