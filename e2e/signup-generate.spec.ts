import { test, expect } from "@playwright/test";

const schema =
  "CREATE TABLE employees (id INT PRIMARY KEY, name TEXT NOT NULL);";

test.describe("workbench generate flow", () => {
  test("signed-in user can generate and download SQL", async ({ page }) => {
    const email = process.env.E2E_TEST_EMAIL;
    const password = process.env.E2E_TEST_PASSWORD;
    test.skip(
      !email || !password,
      "Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD for authenticated E2E",
    );

    await page.goto("/login");
    await page.fill('input[name="email"]', email!);
    await page.fill('input[name="password"]', password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/generate/);

    await page.fill('[data-testid="schema-input"]', schema);
    await page.fill('input[name="schemaName"]', "E2E schema");
    await page.getByRole("button", { name: /^Generate$/ }).click();

    await expect(page.getByText("Ready")).toBeVisible({ timeout: 120_000 });
    await expect(page.getByRole("button", { name: "SQL" })).toBeEnabled();
  });
});
