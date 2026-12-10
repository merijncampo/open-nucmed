// Generates docs/logo.png — the atom mark on an ink tile, for the GitHub README
// and the social preview.
//
// Same rules as the other generators: pure JavaScript (no ImageMagick, no fonts),
// supersampled and box-filtered down, byte-identical on every machine so the
// maintenance workflow can regenerate it without producing a diff.
//
// The geometry lives in scripts/lib/mark.mjs, shared with the icons and the Open
// Graph card. This file used to carry its own copy of the rings, which is how the
// README logo and the favicon ended up as slightly different objects.
import { mkdirSync, writeFileSync } from 'node:fs';
import { renderMark } from './lib/raster.mjs';

const S = 512; // 512 rather than 256: the README shows it at 112 px, but GitHub
// also uses docs/logo.png as a fallback avatar, where it is scaled up.
const png = renderMark(S, { radius: 0.225, scale: 2 });

mkdirSync('docs', { recursive: true });
writeFileSync('docs/logo.png', png);
console.log(`wrote docs/logo.png (${S}x${S})`);
