# Task 25: Playwright E2E Tests

## Status

✅ **Done**

## Goal

Add Playwright E2E tests for critical user flows.

## Context & Relevant Files

- `docs/PRODUCTION_PLAN.md` - Phase 5.1
- `app/` - Pages to test
- `package.json` - Test scripts

## Dependencies

- Task 20 (SQL execution guard) should be complete
- Task 24 (structured logging) should be complete

## Step-by-Step Scope

1. Install Playwright:
   ```bash
   pnpm add -D @playwright/test
   pnpx playwright install
   ```

2. Create `playwright.config.ts`:
   ```typescript
   import { defineConfig } from '@playwright/test';
   
   export default defineConfig({
     testDir: './e2e',
     fullyParallel: true,
     use: {
       baseURL: 'http://localhost:3000',
       screenshot: 'only-on-failure',
     },
     webServer: {
       command: 'pnpm dev',
       port: 3000,
       reuseExistingServer: !process.env.CI,
     },
   });
   ```

3. Create `e2e/signup-generate.spec.ts`:
   ```typescript
   import { test, expect } from '@playwright/test';
   
   test('signup → generate → download', async ({ page }) => {
     // Navigate to signup
     await page.goto('/signup');
     
     // Fill form
     await page.fill('input[name="email"]', `test${Date.now()}@example.com`);
     await page.fill('input[name="password"]', 'TestPassword123');
     await page.click('button[type="submit"]');
     
     // Wait for redirect to workbench
     await expect(page).toHaveURL('/generate');
     
     // Paste schema
     await page.fill('textarea', 'CREATE TABLE employees (id INT PRIMARY KEY);');
     
     // Generate
     await page.click('button:has-text("Generate")');
     
     // Wait for results
     await expect(page.locator('text=Ready')).toBeVisible();
     
     // Download should be available
     await expect(page.locator('button:has-text("Download SQL")')).toBeEnabled();
   });
   ```

4. Create `e2e/history-redownload.spec.ts`:
   - Login with existing account
   - Navigate to history
   - Open saved run
   - Verify no new generation

5. Add npm script:
   ```json
   "test:e2e": "playwright test",
   "test:e2e:ui": "playwright test --ui"
   ```

## Explicitly Out of Scope

- Do NOT add visual regression tests
- Do NOT add load testing
- Do NOT add mobile tests

## Acceptance Criteria

- [ ] E2E tests cover signup → generate → download
- [ ] E2E tests cover history redownload
- [ ] Tests pass in CI environment
- [ ] Screenshots on failure

## Verification Commands

```bash
pnpm test:e2e
pnpm test:e2e --headed # Watch mode
```

## Agent Prompt

```
Complete task 25-e2e-playwright from docs/tasks/.

Goal: Add Playwright E2E tests for critical flows.

Install: pnpm add -D @playwright/test && pnpx playwright install

Create:
1. playwright.config.ts
2. e2e/signup-generate.spec.ts
3. e2e/history-redownload.spec.ts
4. Add test:e2e scripts to package.json

Test flows:
1. Signup → Generate → Download
2. Login → History → Open run → Download (no Gemini call)

Use data-testid attributes where needed.
```
