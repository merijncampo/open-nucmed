/**
 * The icon set, in one table.
 *
 * `gen-icons.mjs` writes these and `tests/assets.test.ts` re-renders them to prove
 * the checked-in PNGs are current. Sharing the table is the point: when the test
 * had its own copy of the options, a change to the maskable inset or the Apple
 * corner radius silently made the test assert the wrong thing.
 *
 *   size    square edge length in pixels
 *   radius  corner radius as a fraction of the tile; 0 = full bleed (iOS, maskable)
 *   inset   shrink the mark inside the tile, for launchers that crop to a circle
 */
export const ICON_TARGETS = [
  { file: 'public/favicon-16.png', size: 16 },
  { file: 'public/favicon-32.png', size: 32 },
  { file: 'public/favicon-48.png', size: 48 },
  // iOS applies its own rounding; a transparent corner would render black.
  { file: 'public/apple-touch-icon.png', size: 180, radius: 0 },
  { file: 'public/icon-192.png', size: 192 },
  { file: 'public/icon-512.png', size: 512 },
  // Maskable: full-bleed background, mark inside the 80 % safe zone, because
  // Android crops this one to a squircle of its own choosing.
  { file: 'public/icon-maskable-512.png', size: 512, radius: 0, inset: 0.74 },
];
