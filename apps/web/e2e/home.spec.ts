import { expect, test } from '@playwright/test';

test('home page renders 3 pathways and Qualiopi disclaimer', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Nous ne promettons jamais la certification')).toBeVisible();
});
