import { test, expect } from '@playwright/test';

test('WelcomeEntry transitions to TwinXperiencePage', async ({ page }) => {
  await page.goto('http://localhost:3001');

  // Wait for the timeout in WelcomeEntry.tsx to trigger the transition
  await page.waitForTimeout(5000);

  // Check that the TwinXperiencePage is rendered
  const twinXperiencePage = await page.locator('text=AI Twin Tech').first();
  await expect(twinXperiencePage).toBeVisible();
});
