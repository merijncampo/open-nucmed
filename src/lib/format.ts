/**
 * Number and dose formatting.
 *
 * Dutch convention: decimal comma, and clinically small doses need a step that
 * `Number.toString()` does not give (0,01 mSv would render as "0.01").
 */

/** Round to a sensible number of significant decimals without trailing zeros. */
const trim = (value: number, decimals: number) =>
  value.toFixed(decimals).replace('.', ',').replace(/,?0+$/, '');

/**
 * Format an effective dose in mSv for display.
 *  - below 0,1 mSv → two decimals (0,01 mSv)
 *  - below 10 mSv  → one decimal only when needed (2,5 mSv)
 *  - 10 and above  → integer (50 mSv)
 */
export function mSv(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  if (value < 0.1) return trim(value, 2);
  if (value < 10) return trim(value, 1);
  return Math.round(value).toString();
}

/**
 * Format a plain number with Dutch decimals and no unnecessary trailing zeros.
 * Used wherever a `toFixed()` would otherwise print `6.3` instead of `6,3`.
 */
export function number(value: number, decimals: number): string {
  if (!Number.isFinite(value)) return '—';
  return trim(value, decimals);
}
