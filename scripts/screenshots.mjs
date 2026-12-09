// Captures the README screenshots from a running build.
//
//   node scripts/screenshots.mjs                       # assumes http://localhost:4173
//   node scripts/screenshots.mjs --base https://open-nucmed.org
//   node scripts/screenshots.mjs --cdp http://127.0.0.1:9222   # use an already
//     running Chromium instead of downloading one (a locked-down or offline box)
//   PLAYWRIGHT_MODULE=/abs/path/node_modules/playwright-core/index.mjs node scripts/…  # resolve from elsewhere
//
// Why a script and not just committed images: the README should not show a UI that
// no longer exists. Chromium is *not* a dependency of this repo (it is 100+ MB and
// needs a sandbox that plain `npm ci` cannot guarantee); install it once with
// `npx playwright install chromium` when you want to refresh the images, then
// commit the result. `npm run build && npm run preview` gives you the base URL.
import { mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const baseArg = args.indexOf('--base');
const base = (baseArg === -1 ? 'http://localhost:4173' : args[baseArg + 1]).replace(/\/$/, '');
const cdpArg = args.indexOf('--cdp');
const cdp = cdpArg === -1 ? null : args[cdpArg + 1];

// playwright-core is enough when a browser is already running (`--cdp`); the full
// package (which downloads Chromium) is only needed for a local launch. Whichever
// module is present, the API used here is identical.
let chromium;
// An absolute path wins (a box where playwright-core lives outside the project);
// a package name is resolved normally for everyone else.
const candidates = [process.env.PLAYWRIGHT_MODULE, 'playwright-core', 'playwright'].filter(Boolean);
for (const name of candidates) {
  try {
    ({ chromium } = await import(name));
    break;
  } catch {
    // try the next one
  }
}
if (!chromium) {
  console.error(
    'Playwright is not installed. Run:\n' +
      '  npm i --no-save playwright && npx playwright install chromium\n' +
      'then run this script again.'
  );
  process.exit(1);
}

/** Pages worth showing: the three audiences, the quality page, and the new ones. */
const SHOTS = [
  { file: 'home.png', path: '/', expect: 'Nucleaire geneeskunde' },
  { file: 'procedure.png', path: '/onderzoeken/psma-pet-ct', expect: 'PSMA' },
  { file: 'isotope-lab.png', path: '/academie/isotopen', expect: 'Isotopenlab' },
  { file: 'cases.png', path: '/academie/casussen', expect: 'Casus' },
  { file: 'case-detail.png', path: '/academie/casussen/case-005', expect: 'Casus' },
  { file: 'preparation.png', path: '/voorbereiding', expect: 'Bereid uw' },
  {
    file: 'preparation-day.png',
    path: '/voorbereiding',
    expect: 'Bereid uw',
    scrollTo: '#tijdlijn',
  },
  {
    file: 'safety.png',
    path: '/veiligheid',
    expect: 'Straling',
    scrollTo: '#leefregelkalender',
  },
  { file: 'quiz.png', path: '/academie/quiz', expect: 'quiz' },
  { file: 'partners.png', path: '/samenwerken', expect: 'Steun die de inhoud' },
  {
    file: 'partners-funding.png',
    path: '/samenwerken',
    expect: 'Steun die de inhoud',
    scrollTo: '#steunen',
  },
  { file: 'status.png', path: '/status', expect: 'Onder de motorkap' },
  {
    file: 'mobile-home.png',
    path: '/',
    expect: 'Nucleaire geneeskunde',
    viewport: { width: 390, height: 844 },
  },
];

mkdirSync('docs/assets', { recursive: true });

const browser = cdp ? await chromium.connectOverCDP(cdp) : await chromium.launch();
try {
  for (const shot of SHOTS) {
    const viewport = shot.viewport ?? { width: 1280, height: 800 };
    // One context for the whole run: creating and closing one per shot is what
    // makes an attached browser (--cdp) drop the connection on the second page.
    const context = cdp
      ? (browser.contexts()[0] ?? (await browser.newContext()))
      : await browser.newContext({
          viewport,
          deviceScaleFactor: 2,
          colorScheme: 'light',
          reducedMotion: 'reduce', // no reveal-on-scroll half-faded sections
          locale: 'nl-NL',
        });
    const page = await context.newPage();
    let session;
    if (cdp) {
      session = await context.newCDPSession(page);
      // deviceScaleFactor 2 is what makes the images crisp on a retina screen and
      // in the README's <img width="640">, which halves them back down.
      await session.send('Emulation.setDeviceMetricsOverride', {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 2,
        mobile: viewport.width < 500,
      });
      await session.send('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-reduced-motion', value: 'reduce' },
          { name: 'prefers-color-scheme', value: 'light' },
        ],
      });
      // Start from a blank document: reusing the previous page's document is what
      // once produced a screenshot of the wrong route.
      await page.goto('about:blank', { timeout: 15_000 }).catch(() => {});
    }
    const target = base + shot.path;
    const response = await page.goto(target, { waitUntil: 'load', timeout: 60_000 });
    if (!response || !response.ok()) {
      throw new Error(`${shot.path} → HTTP ${response?.status() ?? 'no response'}`);
    }
    // Wait for the client router to settle on this route. The prerendered title is
    // not proof: a stale document or a stalled hydration shows the previous page
    // with the new URL in the bar. Reading the DOM is.
    const settle = async () => {
      for (let i = 0; i < 40; i++) {
        const state = await page.evaluate(() => ({
          path: location.pathname,
          text: document.body.innerText.slice(0, 4000),
        }));
        if (state.path === shot.path.split('#')[0] && state.text.length > 200) return state;
        await page.waitForTimeout(150);
      }
      return null;
    };
    let settled = await settle();
    if (!settled && cdp) {
      // One reload is enough: the attached single-process browser sometimes binds
      // the first navigation to the previous document.
      await page.reload({ waitUntil: 'load' });
      settled = await settle();
    }
    if (!settled) throw new Error(`${shot.path} → client router never settled on this route`);
    // The page's own heading is the strongest proof of which page this is. Wait for
    // it (a lazy route chunk lands a moment after the shell), then assert it.
    const h1 = await page
      .locator('h1')
      .first()
      .innerText({ timeout: 15_000 })
      .catch(() => '');
    const expected = shot.expect;
    if (expected && !h1.includes(expected) && !settled.text.includes(expected)) {
      throw new Error(`${shot.path} → wrong page rendered (h1: "${h1}")`);
    }
    // Let fonts settle, the route chunk load and the reveal animations finish.
    await page.waitForTimeout(1600);
    // A hash needs an in-page scroll after the SPA has rendered, or the shot is
    // of the top of the page with the anchor section far below.
    if (shot.scrollTo) {
      await page.evaluate((selector) => {
        document.querySelector(selector)?.scrollIntoView({ block: 'start' });
      }, shot.scrollTo);
      await page.waitForTimeout(700);
    }
    await page.screenshot({ path: `docs/assets/${shot.file}`, fullPage: shot.fullPage });
    await page.close();
    if (!cdp) await context.close();
    console.log(`docs/assets/${shot.file}  ←  ${shot.path}`);
  }
} finally {
  // A launched browser is ours to close; an attached one is not.
  if (!cdp) await browser.close();
}

console.log(
  `\n${SHOTS.length} screenshots written. Commit them, then reference them from README.md.`
);
// An attached browser can keep a handle open; a script that never exits is worse
// than one that does.
if (cdp) process.exit(0);
