import { expect, it } from "vitest";
import { copy } from "./copy";

it("uses the workbench sentences", () => {
  expect(copy.schemaHelper).toBe(
    "SQL CREATE TABLE or Prisma. We parse it. We do not run it.",
  );
  expect(copy.storage).toBe("Saved to your account. Not executed.");
  expect(copy.emptyPreview).toBe("Generated tables show up here.");
  expect(copy.emptyPreviewHelp).toBe(
    "Paste SQL or Prisma on the left, then Generate.",
  );
  expect(copy.generating).toBe("Generating…");
  expect(copy.ready).toBe("Ready");
  expect(copy.savedRun).toBe("Saved run. No new generation.");
  expect(copy.quota(3)).toBe("3 of 50 runs left today");
  expect(copy.quotaReset).toBe("Resets at midnight Bangladesh time.");
  expect(copy.rowHint).toBe("Default 20 rows, maximum 10,000.");
  expect(copy.tableHint).toBe("Maximum 20 tables.");
  expect(copy.oneRun).toBe("One run at a time.");
  expect(copy.pageTitle).toBe("Generate mock data");
  expect(copy.navGenerate).toBe("Generate");
  expect(copy.historyTitle).toBe("History");
  expect(copy.profileTitle).toBe("Profile");
  expect(copy.profileHelper).toBe("Your name is shown on the account menu.");
  expect(copy.profilePacific).toBe("Bangladesh time");
  expect(copy.profileValueMissing).toBe("Not set");
  expect(copy.profileUnavailable).toBe(
    "Your profile is not available right now.",
  );
  expect(copy.historyEmpty).toBe("No saved runs yet.");
  expect(copy.historyEmptyHelp).toBe(
    "Generate mock data on the workbench first.",
  );
  expect(copy.savedSchemasEmpty).toBe("No saved runs yet");
  expect(copy.signInTitle).toBe("Sign in");
  expect(copy.signUpTitle).toBe("Sign up");
  expect(copy.needAccount).toBe("Need an account?");
  expect(copy.hasAccount).toBe("Already have an account?");
  expect(copy.forgotPassword).toBe("Forgot password?");
  expect(copy.resetSent).toBe("Check your email for a reset link.");
  expect(copy.mailConfirmSubject).toBe("Confirm your DeshiMock email");
  expect(copy.passwordMismatch).toBe("Enter the same password in both fields.");
  expect(copy.passwordTooShort).toBe("Use at least 6 characters.");
  expect(copy.productName).toBe("DeshiMock");
  expect(copy.emailRequired).toBe("Enter an email address.");
  expect(copy.passwordRequired).toBe("Enter a password.");
  expect(copy.showPassword).toBe("Show password");
  expect(copy.hidePassword).toBe("Hide password");
  expect(copy.nameRequired).toBe("Enter your name.");
  expect(copy.schemaNameLabel).toBe("Schema name");
  expect(copy.schemaNameRequired).toBe("Enter a schema name.");
  expect(copy.saveSchema).toBe("Save");
  expect(copy.runAgain).toBe("Run again");
  expect(copy.accountFallback).toBe("Account");
  expect(copy.saveFailure).toContain("saving to your account failed");
  expect(copy.saveFailure).toContain("SUPABASE_SERVICE_ROLE_KEY");
  expect(copy.tryAgain).toBe("Try again");
  expect(copy.runTimeout).toBe(
    "Generation timed out. Try fewer rows per table, or run again.",
  );
  expect(copy.unrecognizedSchema).toBe(
    "Paste a SQL CREATE TABLE statement or a Prisma model.",
  );
  expect(copy.unreadableSchema).toContain("Could not read a table");
  expect(copy.clearSchema).toBe("Clear schema");
  expect(copy.signedInSuccess).toBe("Signed in.");
  expect(copy.signedUpSuccess).toBe("Confirm your email, then sign in.");
  expect(copy.signedOutSuccess).toBe("Signed out.");
  expect(copy.historyDeleted).toBe("That run was deleted.");
  expect(copy.historyUnavailable).toBe("This run is not available.");
  expect(copy.historyUnavailableHelp).toBe(
    "It may have been deleted, or it is older than 7 days.",
  );
  expect(copy.historyLoadFailure).toBe("This saved run could not be loaded.");
  expect(copy.notFoundTitle).toBe("Page not found");
  expect(copy.notFoundHelp).toBe("That URL is not a DeshiMock page.");
  expect(copy.backToHome).toBe("Back to home");
  expect(copy.marketingTitle).toBe("Bangladesh mock data from SQL or Prisma.");
  expect(copy.marketingHelp).toBe(
    "Paste a schema. Get names, phones, districts, and related rows.",
  );
  expect(copy.marketingStep1).toBe("Paste SQL or Prisma.");
  expect(copy.marketingStep2).toBe("Generate Bangladesh rows.");
  expect(copy.marketingStep3).toBe("Download .sql, .json, and .csv.");
  expect(copy.marketingHow).toBe("How it works");
  expect(copy.marketingSchema).toBe("Paste a schema");
  expect(copy.marketingSchemaHelp).toBe("SQL CREATE TABLE or a Prisma model.");
  expect(copy.marketingSql).toBe("SQL");
  expect(copy.marketingPrisma).toBe("Prisma");
  expect(copy.marketingSample).toBe("Sample employees");
  expect(copy.marketingRelated).toBe("Sample payroll_items");
  expect(copy.marketingRelatedHelp).toBe(
    "employee_id matches an employees.id from the same run.",
  );
  expect(copy.marketingDownloads).toBe("Downloads");
  expect(copy.marketingLimits).toBe("Limits");
  expect(copy.marketingQuota).toBe("50 runs per day on the free tier.");
  expect(copy.marketingTrust).toBe("We parse it. We do not run it.");
  expect(copy.openWorkbench).toBe("Open workbench");
  expect(copy.marketingHeroCta).toBe("Try it");
  expect(copy.marketingFooterBlurb).toBe(
    "Generate Bangladesh mock data from SQL or Prisma.",
  );
  expect(copy.marketingFooterProduct).toBe("Product");
  expect(copy.marketingFooterAccount).toBe("Account");
  expect(copy.marketingFooterSocial).toBe("Social");
  expect(copy.facebook).toBe("Facebook");
  expect(copy.linkedin).toBe("LinkedIn");
  expect(copy.twitter).toBe("Twitter");
  expect(copy.legalContactEmail).toBe("ahr.web.pro@gmail.com");
  expect(copy.legalPrivacyTitle).toBe("Privacy Policy - DeshiMock");
  expect(copy.marketingWhy).toBe("Why DeshiMock");
  expect(copy.marketingPointParseTitle).toBe("Parse. Do not run.");
  expect(copy.copySchema).toBe("Copy schema");
  expect(copy.copied).toBe("Copied.");
  expect(copy.pageFailure).toBe("Something went wrong.");
  expect(copy.pageFailureHelp).toBe("This page could not be shown. Try again.");
  expect(copy.historyLoadFailureHelp).toBe(
    "Go back home and try opening it from History.",
  );
  expect(copy.accountDeleted).toBe("Your account was deleted.");
});
