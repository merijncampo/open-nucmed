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

test('zoeken biedt een bruikbare uitweg zonder resultaten', async ({ page }) => {
  await page.goto('/zoeken');
  await page.getByLabel('Zoek in de hele site').fill('nietbestaandezoektermxyz123');
  await expect(page.getByText('Geen resultaten', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Alle onderzoeken bekijken' }).click();
  await expect(page).toHaveURL(/\/onderzoeken$/);
});

test('de zoekdialoog opent en sluit met Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Zoeken \(Command/ }).click();
  const dialog = page.getByRole('dialog', { name: /Zoeken in/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('combobox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('het gekozen thema blijft na verversen bewaard', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Thema: nu/ }).click();
  await expect(page.getByRole('button', { name: /Thema: nu donker/ })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await page.reload();
  await expect(page.getByRole('button', { name: /Thema: nu donker/ })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('een afgevinkte voorbereiding blijft na verversen bewaard', async ({ page }) => {
  await page.goto('/voorbereiding');
  const item = page.getByRole('checkbox', { name: /Afspraak en locatie gecontroleerd/ });
  // The real checkbox is screen-reader-only; a visitor clicks its visible label.
  await page.getByText('Afspraak en locatie gecontroleerd', { exact: true }).click();
  await expect(item).toBeChecked();
  await page.reload();
  await expect(item).toBeChecked();
  await page.getByRole('button', { name: /Reset checklist/ }).click();
  await expect(item).not.toBeChecked();
});

test('de AI-wegwijzer is leesbaar zonder externe dienst', async ({ request }) => {
  const response = await request.get('/llms.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  expect(await response.text()).toContain('niet als persoonlijk medisch advies');
});

test('de homepage maakt tijdens het openen geen verzoeken naar andere domeinen', async ({
  page,
}) => {
  const external = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== 'http://127.0.0.1:4179') {
      external.push(url.origin);
    }
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(external).toEqual([]);
});

test('de mobiele navigatie opent en sluit na navigatie', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobiel', 'Navigatiemenu is alleen mobiel zichtbaar.');
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu openen' }).click();
  const nav = page.getByRole('navigation', { name: 'Mobiele navigatie' });
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: 'Onderzoeken', exact: true }).click();
  await expect(page).toHaveURL(/\/onderzoeken$/);
  await expect(nav).toBeHidden();
});

test('de quiz hervat de opgeslagen vraag na verversen', async ({ page }) => {
  await page.goto('/academie/quiz');
  const progress = page.getByRole('progressbar', { name: 'Voortgang van de quiz' });
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('radio').first().click();
  await page.getByRole('button', { name: 'Volgende vraag' }).click();
  await expect(progress).toHaveAttribute('aria-valuenow', '2');
  await expect
    .poll(() =>
      page.evaluate(() => JSON.parse(localStorage.getItem('onm-quiz-progress') || '{}').step)
    )
    .toBe(1);
  await page.reload();
  await expect(progress).toHaveAttribute('aria-valuenow', '2');
});
