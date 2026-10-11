import { test, expect } from "@playwright/test";

test.describe("history redownload", () => {
  test("opens a saved run without generating again", async ({ page }) => {
    const email = process.env.E2E_TEST_EMAIL;
    const password = process.env.E2E_TEST_PASSWORD;
    const historyId = process.env.E2E_TEST_HISTORY_ID;
    test.skip(
      !email || !password || !historyId,
      "Set E2E_TEST_EMAIL, E2E_TEST_PASSWORD, and E2E_TEST_HISTORY_ID",
    );

    await page.goto("/login");
    await page.fill('input[name="email"]', email!);
    await page.fill('input[name="password"]', password!);
    await page.getByRole("button", { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/generate/);

    let generateCalls = 0;
    await page.route("**/api/generate", async (route) => {
      generateCalls += 1;
      await route.continue();
    });

    await page.goto(`/history/${historyId}`);
    await expect(page.getByRole("button", { name: "SQL" })).toBeEnabled({
      timeout: 60_000,
    });
    expect(generateCalls).toBe(0);
  });
});
