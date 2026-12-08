/** Join conditional class names, skipping falsy values. */
export function cn(...values: (string | false | null | undefined)[]): string {
  return values.filter(Boolean).join(' ');
}

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Dutch-locale number formatting for metrics and dosimetry. */
export const nlNumber = (value: number, digits = 0) =>
  new Intl.NumberFormat('nl-NL', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
