import { expect, it } from "vitest";
import { copy } from "./copy";

it("uses the workbench sentences", () => {
  expect(copy.schemaHelper).toBe(
    "SQL CREATE TABLE or Prisma. We parse it. We do not run it.",
  );
  expect(copy.storage).toBe("Saved to your account. Not executed.");
  expect(copy.emptyPreview).toBe("Generated tables show up here.");
  expect(copy.generating).toBe("Generating…");
  expect(copy.ready).toBe("Ready");
  expect(copy.savedRun).toBe("Saved run. No new generation.");
  expect(copy.quota(3)).toBe("3 of 20 runs left today");
  expect(copy.quotaReset).toBe("Resets at midnight Pacific time.");
  expect(copy.rowHint).toBe("Default 20 rows, maximum 100.");
  expect(copy.tableHint).toBe("Maximum 8 tables.");
  expect(copy.oneRun).toBe("One run at a time.");
  expect(copy.pageTitle).toBe("Generate mock data");
  expect(copy.historyTitle).toBe("History");
  expect(copy.signInTitle).toBe("Sign in");
  expect(copy.signUpTitle).toBe("Sign up");
  expect(copy.needAccount).toBe("Need an account?");
  expect(copy.hasAccount).toBe("Already have an account?");
  expect(copy.forgotPassword).toBe("Forgot password?");
  expect(copy.resetSent).toBe("Check your email for a reset link.");
  expect(copy.passwordMismatch).toBe("Enter the same password in both fields.");
  expect(copy.passwordTooShort).toBe("Use at least 6 characters.");
  expect(copy.productName).toBe("DeshiMock");
  expect(copy.emailRequired).toBe("Enter an email address.");
  expect(copy.passwordRequired).toBe("Enter a password.");
  expect(copy.nameRequired).toBe("Enter your name.");
  expect(copy.schemaNameLabel).toBe("Schema name");
  expect(copy.saveSchema).toBe("Save");
  expect(copy.runAgain).toBe("Run again");
  expect(copy.tryAgain).toBe("Try again");
});
