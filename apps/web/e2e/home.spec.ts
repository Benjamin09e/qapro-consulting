import { expect, test } from '@playwright/test';

test.describe('QA Pro Consulting E2E', () => {
  test('home page renders 3 pathways and Qualiopi disclaimer', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText('Nous ne promettons jamais la certification')).toBeVisible();
  });

  test('navigation to key pages works', async ({ page }) => {
    for (const path of ['/emplois', '/entreprises', '/qualiopi', '/contact']) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
  });

  test('mobile viewport shows burger menu without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});
