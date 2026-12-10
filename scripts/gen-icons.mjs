// Raster icons from the shared mark definition (scripts/lib/mark.mjs).
//
//   public/favicon-16/32/48.png    browser tabs, bookmarks, Windows taskbar
//   public/apple-touch-icon.png    iOS home screen (no rounding: iOS adds it)
//   public/icon-192/512.png        PWA manifest
//   public/icon-maskable-512.png   PWA manifest, `purpose: maskable`
//
// Deterministic: the same input gives byte-identical output, so the weekly
// maintenance job can regenerate them without opening a PR every run. The target
// table lives in scripts/lib/icons.mjs so tests/assets.test.ts can re-render the
// same files and fail when a checked-in icon is stale.
import { writeFileSync } from 'node:fs';
import { renderMark } from './lib/raster.mjs';
import { ICON_TARGETS } from './lib/icons.mjs';

for (const { file, size, radius, inset } of ICON_TARGETS) {
  writeFileSync(file, renderMark(size, { radius, inset }));
  console.log('wrote', file, `${size}x${size}`);
}
