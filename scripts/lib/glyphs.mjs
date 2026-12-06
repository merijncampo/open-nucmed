/**
 * Dependency-free bitmap typeface for build-time imagery (the Open Graph card).
 *
 * A 5x7 core face plus a 6x9 extended face for the accented Dutch glyphs, drawn
 * from parametric primitives so there are no font files to install and the
 * output is identical on every machine.
 */

const CORE = [
  '01110', // A
  '10001',
  '10001',
  '11111',
  '10001',
  '10001',
  '10001',
  '11110', // B
  '10000',
  '11110',
  '10001',
  '10001',
  '10001',
  '11110',
  '01111', // C
  '10000',
  '10000',
  '10000',
  '10000',
  '10000',
  '01111',
  '11110', // D
  '10001',
  '10001',
  '10001',
  '10001',
  '10001',
  '11110',
  '11111', // E
  '10000',
  '10000',
  '11110',
  '10000',
  '10000',
  '11111',
  '11111', // F
  '10000',
  '10000',
  '11110',
  '10000',
  '10000',
  '10000',
  '01110', // G
  '10001',
  '10000',
  '10111',
  '10001',
  '10001',
  '01111',
  '10001', // H
  '10001',
  '10001',
  '11111',
  '10001',
  '10001',
  '10001',
  '11111', // I
  '00100',
  '00100',
  '00100',
  '00100',
  '00100',
  '11111',
  '00111', // J
  '00010',
  '00010',
  '00010',
  '10010',
  '10010',
  '01100',
  '10001', // K
  '10010',
  '10100',
  '11000',
  '10100',
  '10010',
  '10001',
  '10000', // L
  '10000',
  '10000',
  '10000',
  '10000',
  '10000',
  '11111',
  '10001', // M
  '11011',
  '10101',
  '10101',
  '10001',
  '10001',
  '10001',
  '10001', // N
  '11001',
  '10101',
  '10011',
  '10001',
  '10001',
  '10001',
  '01110', // O
  '10001',
  '10001',
  '10001',
  '10001',
  '10001',
  '01110',
  '11110', // P
  '10001',
  '10001',
  '11110',
  '10000',
  '10000',
  '10000',
  '01110', // Q
  '10001',
  '10001',
  '10001',
  '10101',
  '10010',
  '01101',
  '11110', // R
  '10001',
  '10001',
  '11110',
  '10010',
  '10001',
  '10001',
  '01111', // S
  '10000',
  '10000',
  '01110',
  '00001',
  '00001',
  '11110',
  '11111', // T
  '00100',
  '00100',
  '00100',
  '00100',
  '00100',
  '00100',
  '10001', // U
  '10001',
  '10001',
  '10001',
  '10001',
  '10001',
  '01110',
  '10001', // V
  '10001',
  '10001',
  '10001',
  '10001',
  '01010',
  '00100',
  '10001', // W
  '10001',
  '10001',
  '10101',
  '10101',
  '11011',
  '10001',
  '10001', // X
  '10001',
  '01010',
  '00100',
  '01010',
  '10001',
  '10001',
  '10001', // Y
  '10001',
  '01010',
  '00100',
  '00100',
  '00100',
  '00100',
  '11111', // Z
  '00001',
  '00010',
  '00100',
  '01000',
  '10000',
  '11111',
  '00100', // ·
  '00100',
  '00100',
];

const DIGITS = [
  '01110', // 0
  '10011',
  '10101',
  '10101',
  '11001',
  '10001',
  '01110',
  '00100', // 1
  '01100',
  '00100',
  '00100',
  '00100',
  '00100',
  '01110',
  '01110', // 2
  '10001',
  '00001',
  '00110',
  '01000',
  '10000',
  '11111',
  '11111', // 3
  '00010',
  '00100',
  '00010',
  '00001',
  '10001',
  '01110',
  '00110', // 4
  '01010',
  '10010',
  '10010',
  '11111',
  '00010',
  '00010',
  '11111', // 5
  '10000',
  '11110',
  '00001',
  '00001',
  '10001',
  '01110',
  '01110', // 6
  '10000',
  '10000',
  '11110',
  '10001',
  '10001',
  '01110',
  '11111', // 7
  '00001',
  '00010',
  '00100',
  '01000',
  '01000',
  '01000',
  '01110', // 8
  '10001',
  '10001',
  '01110',
  '10001',
  '10001',
  '01110',
  '01110', // 9
  '10001',
  '10001',
  '01111',
  '00001',
  '00001',
  '01110',
];

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const GLYPHS = new Map();

const register = (char, rows) => GLYPHS.set(char, rows);
LETTERS.split('').forEach((char, index) => register(char, CORE.slice(index * 7, index * 7 + 7)));
'0123456789'.split('').forEach((char, index) => register(char, DIGITS.slice(index * 7, index * 7 + 7)));
register(' ', Array.from({ length: 7 }, () => '00000'));
register('-', Array.from({ length: 7 }, (_v, row) => (row === 3 ? '11111' : '00000')));
register('/', ['00001', '00010', '00010', '00100', '01000', '01000', '10000']);
register(':', ['00000', '00100', '00100', '00000', '00100', '00100', '00000']);
register('.', ['00000', '00000', '00000', '00000', '00000', '00100', '00100']);
// The core glyph sheet ends with the middle dot; reuse it for the separator.
register('·', ['00000', '00000', '00100', '00100', '00100', '00000', '00000']);

/** Accented capitals, drawn on the same 5x7 grid with the accent above. */
const ACCENTS = {
  É: { base: 'E', accent: '00100 01000 00000' },
  Ë: { base: 'E', accent: '01010 00000 00000' },
  Ï: { base: 'I', accent: '01010 00000 00000' },
  Ö: { base: 'O', accent: '01010 00000 00000' },
  Ü: { base: 'U', accent: '01010 00000 00000' },
  À: { base: 'A', accent: '00100 00010 00000' },
  Â: { base: 'A', accent: '00100 01010 00000' },
  Ä: { base: 'A', accent: '01010 00000 00000' },
  Ç: { base: 'C', accent: '00000 00000 00010' },
  Ñ: { base: 'N', accent: '00110 01000 00000' },
};

const drawGlyph = (px, width, height, rows, x0, y0, pixel, color, alpha) => {
  for (let row = 0; row < rows.length; row++) {
    for (let col = 0; col < rows[row].length; col++) {
      if (rows[row][col] !== '1') continue;
      for (let dy = 0; dy < pixel; dy++) {
        for (let dx = 0; dx < pixel; dx++) {
          const x = x0 + col * pixel + dx;
          const y = y0 + row * pixel + dy;
          if (x < 0 || y < 0 || x >= width || y >= height) continue;
          const i = (y * width + x) * 4;
          px[i] = Math.round(px[i] * (1 - alpha) + color[0] * alpha);
          px[i + 1] = Math.round(px[i + 1] * (1 - alpha) + color[1] * alpha);
          px[i + 2] = Math.round(px[i + 2] * (1 - alpha) + color[2] * alpha);
          px[i + 3] = 255;
        }
      }
    }
  }
};

/**
 * Draw a single line of text.
 * `size` is the cap height in pixels; `tracking` adds extra pixel columns.
 */
export const drawText = (px, width, height, text, options) => {
  const { x, y, size = 32, weight = 'regular', color = [255, 255, 255], alpha = 1, tracking = 0 } = options;
  const pixel = Math.max(1, Math.round(size / 7));
  const advance = 5 * pixel + pixel + tracking;
  let cursor = x;

  for (const raw of text) {
    const char = raw.toUpperCase();
    const accented = ACCENTS[char];
    const rows = GLYPHS.get(accented ? accented.base : char);
    if (!rows) {
      cursor += advance;
      continue;
    }
    if (accented) {
      const accentRows = accented.accent.split(' ');
      drawGlyph(px, width, height, accentRows, cursor, y - accentRows.length * pixel, pixel, color, alpha);
    }
    drawGlyph(px, width, height, rows, cursor, y, pixel, color, alpha);
    if (weight === 'bold') {
      // Fake a bolder weight by repeating the glyph one pixel to the right.
      drawGlyph(px, width, height, rows, cursor + pixel, y, pixel, color, alpha);
      if (accented) {
        const accentRows = accented.accent.split(' ');
        drawGlyph(px, width, height, accentRows, cursor + pixel, y - accentRows.length * pixel, pixel, color, alpha);
      }
    }
    cursor += advance + (weight === 'bold' ? pixel : 0);
  }

  return cursor;
};
