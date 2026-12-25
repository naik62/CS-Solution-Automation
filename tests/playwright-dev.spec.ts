// spec: specs/playwright-dev.md
// seed: tests/seed.spec.ts

import { test, expect } from '@playwright/test';

test.describe('playwright.dev homepage', () => {
  test('should have the correct page title', async ({ page }) => {
    // 1. Open https://playwright.dev/.
    await page.goto('https://playwright.dev/');

    // 2. Read the document title.
    // Expected: Title is `Fast and reliable end-to-end testing for modern web apps | Playwright`.
    await expect(page).toHaveTitle(
      'Fast and reliable end-to-end testing for modern web apps | Playwright',
    );
  });

  test('should navigate via Get started link', async ({ page }) => {
    // 1. Open https://playwright.dev/.
    await page.goto('https://playwright.dev/');

    // 2. Locate the link with accessible name / visible text Get started.
    const getStarted = page.getByRole('link', { name: 'Get started' });

    // 3. Confirm it is visible and enabled.
    await expect(getStarted).toBeVisible();
    await expect(getStarted).toBeEnabled();
    await expect(getStarted).toHaveAttribute('href', /\/docs\/intro/);

    // 4. Click Get started.
    await getStarted.click();

    // Expected: Navigation lands on the intro docs page.
    await expect(page).toHaveURL('https://playwright.dev/docs/intro');
  });
});
