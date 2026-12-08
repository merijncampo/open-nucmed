// Captures the README screenshots from a running build.
//
//   node scripts/screenshots.mjs                       # assumes http://localhost:4173
//   node scripts/screenshots.mjs --base https://open-nucmed.org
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

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error(
    'Playwright is not installed. Run:\n' +
      '  npm i --no-save playwright && npx playwright install chromium\n' +
      'then run this script again.'
  );
  process.exit(1);
}

/** Pages worth showing on the README: the three audiences plus the quality page. */
const SHOTS = [
  { file: 'home.png', path: '/', fullPage: false },
  { file: 'procedure.png', path: '/onderzoeken/psma-pet-ct', fullPage: false },
  { file: 'isotope-lab.png', path: '/academie/isotopen', fullPage: false },
  { file: 'status.png', path: '/status', fullPage: false },
  { file: 'mobile-home.png', path: '/', viewport: { width: 390, height: 844 }, fullPage: false },
];

mkdirSync('docs/assets', { recursive: true });

const browser = await chromium.launch();
try {
  for (const shot of SHOTS) {
    const context = await browser.newContext({
      viewport: shot.viewport ?? { width: 1280, height: 800 },
      deviceScaleFactor: 2,
      colorScheme: 'light',
      reducedMotion: 'reduce', // no reveal-on-scroll half-faded sections
      locale: 'nl-NL',
    });
    const page = await context.newPage();
    const response = await page.goto(base + shot.path, { waitUntil: 'networkidle' });
    if (!response || !response.ok()) {
      throw new Error(`${shot.path} → HTTP ${response?.status() ?? 'no response'}`);
    }
    // Let fonts settle and the reveal animations finish.
    await page.waitForTimeout(600);
    await page.screenshot({ path: `docs/assets/${shot.file}`, fullPage: shot.fullPage });
    await context.close();
    console.log(`docs/assets/${shot.file}  ←  ${shot.path}`);
  }
} finally {
  await browser.close();
}

console.log(
  `\n${SHOTS.length} screenshots written. Commit them, then reference them from README.md.`
);
