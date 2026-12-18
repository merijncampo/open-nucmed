import { test, expect } from '@playwright/test';

test('de homepage is zichtbaar', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('main')).toBeVisible();
});

test('de onderzoekscatalogus is te filteren', async ({ page }) => {
  await page.goto('/onderzoeken');
  await page.getByLabel('Zoek in onderzoeken').fill('botscan');
  await expect(page.getByRole('link', { name: /botscan/i }).first()).toBeVisible();
});

test('zoeken vindt een onderzoek', async ({ page }) => {
  await page.goto('/zoeken');
  await page.getByLabel('Zoek in de hele site').fill('botscan');
  await expect(page.getByRole('link', { name: /botscan/i }).first()).toBeVisible();
});
