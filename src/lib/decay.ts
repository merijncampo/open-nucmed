/** Nuclear decay maths — shared by the isotope lab and quiz explanations. */

/** Remaining fraction of activity after `elapsedSeconds`. */
export const decayFraction = (halfLifeSeconds: number, elapsedSeconds: number) =>
  Math.pow(0.5, elapsedSeconds / halfLifeSeconds);

/** Number of half-lives that fit into `elapsedSeconds`. */
export const halfLivesElapsed = (halfLifeSeconds: number, elapsedSeconds: number) =>
  elapsedSeconds / halfLifeSeconds;

/** Dutch-friendly duration, e.g. "6,01 uur" or "1 dag en 4 uur". */
export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return '0 s';
  if (totalSeconds < 90) return `${Number(totalSeconds.toFixed(1)).toString().replace('.', ',')} s`;
  // Switch at the hour boundary: "60 min" next to "1,5 uur" reads like two
  // different formats on one screen.
  if (totalSeconds < 3600) return `${Math.round(totalSeconds / 60)} min`;
  if (totalSeconds < 172800) {
    const hours = totalSeconds / 3600;
    return `${Number(hours.toFixed(1)).toString().replace('.', ',')} uur`;
  }
  const days = totalSeconds / 86400;
  if (days < 30) return `${Number(days.toFixed(1)).toString().replace('.', ',')} dagen`;
  return `${Number((days / 30.4).toFixed(1))
    .toString()
    .replace('.', ',')} maanden`;
}

export function formatActivity(bq: number): { value: string; unit: string } {
  if (!Number.isFinite(bq)) return { value: '—', unit: '' };
  if (bq >= 1e9) return { value: (bq / 1e9).toFixed(2).replace('.', ','), unit: 'GBq' };
  if (bq >= 1e6) return { value: (bq / 1e6).toFixed(1).replace('.', ','), unit: 'MBq' };
  if (bq >= 1e3) return { value: (bq / 1e3).toFixed(1).replace('.', ','), unit: 'kBq' };
  return { value: Math.round(bq).toString(), unit: 'Bq' };
}

/** Shared time axis for charts, in seconds. */
export const TIME_PRESETS = [
  { label: '1 uur', seconds: 3600 },
  { label: '24 uur', seconds: 86400 },
  { label: '7 dagen', seconds: 604800 },
  { label: '30 dagen', seconds: 2592000 },
];
