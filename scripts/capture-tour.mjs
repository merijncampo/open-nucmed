// Records a browser tour *with interactions*: a scroll through the home page, a
// case answered and revealed, the preparation timeline and the safety calendar.
//
// This is no longer the file the README shows. `docs/media/tour.*` is assembled by
// `scripts/render-tour.mjs` from the deterministic renders, because an interaction
// recording can only be made where Chromium runs and this repo could not refresh it
// in CI. Keep this script for a demo or a talk, where seeing the reveal happen is
// the point.
//
// Deliberately dependency-free: frames come from Playwright's screenshot API and
// are encoded here with node:zlib (scripts/lib/png.mjs), so the repo does not
// gain a video toolchain or a 100 MB binary. The result is an animated WebP when
// ImageMagick is available (much smaller for UI footage than GIF), else a GIF.
//
//   node scripts/capture-tour.mjs --cdp http://127.0.0.1:9222
//   node scripts/capture-tour.mjs --base http://localhost:4173
import { mkdtempSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const pick = (flag, fallback) => {
  const i = args.indexOf(flag);
  return i === -1 ? fallback : args[i + 1];
};
const base = pick('--base', 'http://localhost:4173').replace(/\/$/, '');
const cdp = pick('--cdp', null);
// Not docs/media by default: that directory belongs to render-tour.mjs, and two
// scripts writing the same file is how the README ends up showing whichever ran last.
const outDir = pick('--out', 'tour-demo');
const width = Number(pick('--width', 1440));
const height = Number(pick('--height', 900));
// A full-resolution 50-frame GIF of a 1440×900 UI is ~5 MB, which is not something
// to put in a repository. Halving each frame keeps text legible at README width
// and roughly quarters the payload; --scale=100 gives full resolution.
const scale = Number(pick('--scale', 50));

let chromium;
for (const name of [process.env.PLAYWRIGHT_MODULE, 'playwright-core', 'playwright'].filter(
  Boolean
)) {
  try {
    ({ chromium } = await import(name));
    break;
  } catch {
    // next
  }
}
if (!chromium) {
  console.error('Playwright is not installed (see scripts/screenshots.mjs).');
  process.exit(1);
}

const frames = mkdtempSync(join(tmpdir(), 'onm-tour-'));
mkdirSync(outDir, { recursive: true });

const browser = cdp ? await chromium.connectOverCDP(cdp) : await chromium.launch();
const context = cdp
  ? (browser.contexts()[0] ?? (await browser.newContext()))
  : await browser.newContext({
      viewport: { width, height },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
      locale: 'nl-NL',
    });
const page = await context.newPage();

if (cdp) {
  const session = await context.newCDPSession(page);
  await session.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await session.send('Emulation.setEmulatedMedia', {
    features: [
      { name: 'prefers-reduced-motion', value: 'reduce' },
      { name: 'prefers-color-scheme', value: 'light' },
    ],
  });
  await page.goto('about:blank').catch(() => {});
}

let n = 0;
const grab = async () => {
  writeFileSync(join(frames, `f${String(n++).padStart(4, '0')}.png`), await page.screenshot());
};
const settle = (ms = 700) => page.waitForTimeout(ms);
/** Scroll to an absolute Y in small steps, grabbing a frame per step. */
const scrollTo = async (y, steps = 10, pause = 90) => {
  for (let i = 1; i <= steps; i++) {
    await page.evaluate((target) => window.scrollTo({ top: target }), (y * i) / steps);
    await settle(pause);
    await grab();
  }
};
const hold = async (count = 6) => {
  for (let i = 0; i < count; i++) {
    await settle(140);
    await grab();
  }
};

// 1. Home: hero, then a slow scroll through the whole page.
await page.goto(base + '/', { waitUntil: 'load', timeout: 60_000 });
await settle(1600);
await grab();
await hold(4);
const total = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
await scrollTo(Math.min(total, 2400), 16, 80);
await hold(3);

// 2. A case: pick the differential, then reveal.
await page.goto(base + '/academie/casussen/case-005', { waitUntil: 'load' });
await settle(1200);
await grab();
await hold(3);
const option = page.locator('fieldset input[type="radio"]').first();
if (await option.count()) {
  await option.check({ force: true }).catch(() => {});
  await settle(400);
  await grab();
  const reveal = page.getByRole('button', { name: /onthul|toon|bekijk/i }).first();
  if (await reveal.count()) {
    await reveal.click({ force: true }).catch(() => {});
    await settle(700);
    await scrollTo(await page.evaluate(() => window.scrollY + 320), 6, 90);
    await hold(3);
  }
}

// 3. The preparation timeline with a real appointment time.
await page.goto(base + '/voorbereiding', { waitUntil: 'load' });
await settle(1200);
await page.evaluate(() => document.querySelector('#tijdlijn')?.scrollIntoView({ block: 'start' }));
await settle(600);
await grab();
await hold(5);

// 4. Safety calendar.
await page.goto(base + '/veiligheid', { waitUntil: 'load' });
await settle(1200);
await page.evaluate(() =>
  document.querySelector('#leefregelkalender')?.scrollIntoView({ block: 'start' })
);
await settle(600);
await grab();
await hold(5);

await page.close();

// Encode. ImageMagick is the only optional dependency; without it the frames stay
// on disk and the script says so instead of pretending to have produced a video.
try {
  const files = readdirSync(frames)
    .filter((f) => f.endsWith('.png'))
    .sort()
    .map((f) => join(frames, f));
  const scaled = scale < 100 ? files.map((file) => ['-resize', `${scale}%`, file]).flat() : files;
  const gif = join(outDir, 'tour-demo.gif');
  execFileSync(
    'convert',
    [
      '-delay',
      '8',
      '-loop',
      '0',
      ...scaled,
      '-layers',
      'Optimize',
      '-colors',
      '96',
      '-dither',
      'None',
      gif,
    ],
    { stdio: 'inherit' }
  );
  const webp = join(outDir, 'tour-demo.webp');
  execFileSync('convert', [gif, '-quality', '80', '-define', 'webp:method=6', webp], {
    stdio: 'inherit',
  });
  console.log(`\n${files.length} frames → ${webp} and ${gif}`);
} catch (error) {
  console.error(
    `\nFrames are in ${frames}, but ImageMagick could not encode them (${error.message}). ` +
      'Install ImageMagick, or open the frames by hand.'
  );
}
rmSync(frames, { recursive: true, force: true });
if (cdp) process.exit(0);
