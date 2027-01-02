import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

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
  await page.getByRole('button', { name: /Zoeken K \(Command/ }).click();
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

test('iedere doelgroep vindt een duidelijke ingang', async ({ page }) => {
  await page.goto('/');
  const routes = page.getByRole('navigation', { name: 'Kies uw route' });
  await expect(routes.getByRole('link', { name: /ik zoek een onderzoek/i })).toHaveAttribute(
    'href',
    '/onderzoeken'
  );
  await expect(routes.getByRole('link', { name: /studeer of wil oefenen/i })).toHaveAttribute(
    'href',
    '/academie'
  );
  await expect(routes.getByRole('link', { name: /werk in de zorg/i })).toHaveAttribute(
    'href',
    '/kennisbank'
  );
});

test('instellingen zijn zichtbaar bereikbaar en toetsenbordbedienbaar', async ({ page }) => {
  await page.goto('/');
  if (await page.getByRole('button', { name: 'Menu openen' }).isVisible())
    await page.getByRole('button', { name: 'Menu openen' }).click();
  const settings = page.getByRole('button', { name: 'Weergave en toegankelijkheid' });
  await settings.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Instellingen' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Instellingen' })).toBeHidden();
});

test('onderzoek toont alle stappen en opent de juiste checklist', async ({ page }) => {
  await page.goto('/onderzoeken/fdg-pet-ct');
  for (const name of [
    'Voorbereiding',
    'Tijdens het onderzoek',
    'Na het onderzoek',
    'Medische en technische informatie',
  ]) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(page.getByText('Uw afspraakbrief gaat voor', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Open de checklist voor FDG PET/CT' }).click();
  await expect(page).toHaveURL(/onderzoek=fdg-pet-ct/);
  await expect(page.getByRole('heading', { name: 'FDG PET/CT', exact: true })).toBeVisible();
  await expect(page.getByText('Instructies over eten en drinken gecontroleerd')).toBeVisible();
  await expect(
    page.getByText('Ongeveer 1–1,5 liter water en frequent plassen versnelt de uitscheiding.')
  ).toHaveCount(0);
  await expect(
    page.getByText('Alleen water. Geen koffie, thee met melk, snoep of kauwgom.')
  ).toHaveCount(0);
});

test('meerdere afspraken worden niet als één doorlopend bezoek gepresenteerd', async ({ page }) => {
  await page.goto('/onderzoeken/sehcat');
  await expect(page.getByText(/twee bezoeken/i).first()).toBeVisible();
});

test('smalle schermen hebben geen horizontale overflow', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const path of ['/', '/onderzoeken/botscan']) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
  }
});

test('grotere tekst blijft bruikbaar op een smal scherm', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu openen' }).click();
  await page.getByRole('button', { name: 'Weergave en toegankelijkheid' }).click();
  await page.getByRole('radio', { name: 'Groter', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.goto('/onderzoeken/botscan');
  await expect(page.getByRole('heading', { name: 'Voorbereiding', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  const overflow = await page.evaluate(() => ({
    width: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    elements: [...document.querySelectorAll('body *')]
      .map((element) => ({
        tag: element.tagName,
        className: element.getAttribute('class'),
        right: Math.round(element.getBoundingClientRect().right),
        width: Math.round(element.getBoundingClientRect().width),
        scrollWidth: element.scrollWidth,
        text: (element.textContent || '').trim().slice(0, 70),
      }))
      .filter((element) => element.right > window.innerWidth + 1)
      .slice(0, 20),
  }));
  expect(overflow.scrollWidth, JSON.stringify(overflow)).toBeLessThanOrEqual(overflow.width);
});

test('homepage blijft bruikbaar op 320 pixels en 200 procent tekst', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Reveal each section before measuring: below-the-fold cards may initially be hidden.
  for (const section of await page.locator('main > section').all()) {
    await section.scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
  }
  for (const name of ['Afdelingen bekijken', 'Veelgestelde vragen']) {
    const link = page.getByRole('link', { name, exact: true }).last();
    await expect(link).toBeVisible();
    const bounds = await link.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  }
  await expect(
    page
      .getByRole('navigation', { name: 'Kies uw route' })
      .getByRole('link', { name: /ik zoek een onderzoek/i })
  ).toBeVisible();
});

test('navigatie blijft passen bij grotere letters op desktop', async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== 'desktop',
    'Desktopbreedtes worden hier afzonderlijk gecontroleerd.'
  );
  for (const width of [1280, 1360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => {
      document.documentElement.dataset.textSize = 'xlarge';
    });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)
    ).toBe(true);
    const nav = page.getByRole('navigation', { name: 'Hoofdnavigatie' });
    if (await nav.isVisible())
      await expect(nav.getByRole('link', { name: 'Academie' })).toBeVisible();
  }
});

test('GitHub-pagina heeft bruikbare navigatie en uitklapbare keuzes', async ({ page }) => {
  await page.goto('/over/github');
  await page.getByRole('link', { name: 'Vind jouw bijdrage' }).click();
  await expect(page).toHaveURL(/#routes$/);
  await expect(page.getByRole('heading', { name: 'Waar wil je beginnen?' })).toBeVisible();
  const reportContent = page.getByRole('link', { name: 'Meld een inhoudelijk punt' });
  await reportContent.focus();
  await expect(reportContent).toBeFocused();
  await expect(reportContent).toHaveAttribute('href', /medische-fout\.yml$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
  await page
    .getByRole('navigation', { name: 'Op deze pagina' })
    .getByRole('link', { name: 'Afwegingen' })
    .click();
  await expect(page).toHaveURL(/#uit$/);
  const choices = page.locator('details#veiligheid');
  await choices.locator('summary').click();
  await expect(choices.getByRole('heading', { name: 'pull_request_target' })).toBeVisible();
  const minutes = page.getByText('Bekijk de vastgelegde verdeling per workflow');
  await minutes.click();
  await expect(page.getByRole('table', { name: /Vastgelegde Actions-cijfers/ })).toBeVisible();
});

test('zichtbare labels passen bij toegankelijke namen op de GitHub-pagina', async ({ page }) => {
  await page.goto('/over/github');
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const labelMismatches = () =>
    page.evaluate(async () => {
      const result = await window.axe.run(document, {
        runOnly: { type: 'rule', values: ['label-content-name-mismatch'] },
      });
      return result.violations.flatMap((violation) => violation.nodes.map((node) => node.html));
    });

  expect(await labelMismatches()).toEqual([]);
  const menu = page.getByRole('button', { name: 'Menu openen' });
  if (await menu.isVisible()) {
    await menu.click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    expect(await labelMismatches()).toEqual([]);
  }
});

test('speelse werkklok wisselt van vraag en blijft bruikbaar op mobiel', async ({ page }) => {
  await page.goto('/is-het-al-tijd');
  await expect(
    page.getByRole('heading', { name: 'Is het al tijd om te werken?', exact: true, level: 2 })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Werken?' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await page.getByRole('button', { name: 'Bier?' }).click();
  await expect(page.getByRole('heading', { name: 'Is het al tijd voor bier?' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bier?' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true
  );
});

test('bronstatus is met toetsenbord bereikbaar en duidelijk bij een onderzoek', async ({
  page,
}) => {
  await page.goto('/onderzoeken/botscan');
  const link = page.getByRole('link', { name: 'Bekijk de toelichting' });
  await expect(link).toBeVisible();
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#bron-en-beoordeling$/);
  const section = page
    .locator('section')
    .filter({ has: page.getByRole('heading', { name: 'Bron en beoordeling' }) });
  await expect(section).toContainText('niet vastgelegd');
  await expect(section.getByRole('link', { name: 'algemene bronnen' })).toHaveAttribute(
    'href',
    '/over#bronnen'
  );
});

test('de homepage brengt zoeken en de doelgroeproutes bij elkaar', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: /nucleaire.*geneeskunde.*informatie/i, level: 1 })
  ).toBeVisible();
  const search = page.getByRole('search').filter({ has: page.locator('#hero-search') });
  await search.getByLabel('Zoek een onderzoek, therapie of vraag').fill('botscan');
  await search.getByRole('button', { name: 'Zoek' }).click();
  await expect(page).toHaveURL(/\/zoeken\?q=botscan/);
  await expect(page.getByRole('link', { name: /botscan/i }).first()).toBeVisible();
});

test('voorgebouwde paginas hydrateren zonder browserfouten', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  for (const path of ['/', '/over/github', '/onderzoeken/botscan']) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('dosisvergelijking blijft leesbaar bij grote tekst en is niet interactief', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  const chart = page
    .getByRole('heading', { name: 'Stralingsdosis in perspectief' })
    .locator('..')
    .locator('..')
    .locator('..');
  await chart.scrollIntoViewIfNeeded();
  const rows = chart.locator('li');
  await expect(rows).toHaveCount(10);
  for (const row of await rows.all()) {
    const label = row.locator(':scope > span').nth(0);
    const value = row.locator(':scope > span').nth(2);
    const boxes = await Promise.all([label.boundingBox(), value.boundingBox()]);
    expect(boxes[0]).not.toBeNull();
    expect(boxes[1]).not.toBeNull();
    expect(boxes[0].x + boxes[0].width).toBeLessThanOrEqual(boxes[1].x + 1);
    await expect(row).not.toHaveAttribute('tabindex');
    await expect(value).toContainText('mSv');
  }
  await expect(chart).toContainText('geen persoonlijke dosis');
});

test('behandelingen tonen bronstatus en openen PSMA via de homepage', async ({ page }) => {
  await page.goto('/');
  const link = page.getByRole('link', { name: 'Over PSMA-therapie' });
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page).toHaveURL(/\/therapie#therapy-lu-psma$/);
  await expect(page.getByRole('heading', { name: 'Bron en beoordeling' })).toBeVisible();
  await expect(page.locator('#therapy-editorial').locator('..')).toContainText(
    'niet per behandeling vastgelegd'
  );
  await expect(page.locator('#therapy-lu-psma button').first()).toHaveAttribute(
    'aria-expanded',
    'true'
  );
});

test('contactroutes noemen openbare meldingen en bieden geen onbevestigd e-mailadres', async ({
  page,
}) => {
  await page.goto('/contact');
  await expect(page.getByText(/GitHub-issues zijn openbaar/)).toBeVisible();
  await expect(page.getByText(/geen bevestigde privé-meldroute/)).toBeVisible();
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Open het formulier' })).toHaveCount(3);
  await page.goto('/faq');
  await page.getByRole('button', { name: 'Contact opnemen' }).click();
  const dialog = page.getByRole('dialog', { name: 'Een melding doen' });
  await expect(dialog).toContainText('GitHub-issues zijn openbaar');
  await expect(dialog.locator('a[href^="mailto:"]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});

test('homepage search exposes a reviewable experimental agent form', async ({ page }) => {
  await page.goto('/');
  const form = page.getByTestId('hero-search-form');
  await expect(form).toHaveAttribute('toolname', 'search_site');
  await expect(form).toHaveAttribute('tooldescription', /geen persoonlijke/);
  await expect(form).not.toHaveAttribute('toolautosubmit', '');
  await page.getByTestId('hero-search-input').fill('botscan');
  await form.getByRole('button', { name: 'Zoek' }).click();
  await expect(page).toHaveURL(/\/zoeken\?q=botscan/);
});

test('agent accessibility tree exposes the named search form', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('hero-search-input')).toBeVisible();
  const tree = await page.locator('main').ariaSnapshot();
  expect(tree).toMatch(/heading/);
  expect(tree).toMatch(/textbox "Zoek een onderzoek, therapie of vraag"/);
  expect(tree).toMatch(/button "Zoek"/);
});
