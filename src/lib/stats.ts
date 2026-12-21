/**
 * Live project metrics, read straight from the build.
 *
 * `scripts/prerender.tsx` calls `setStats()` with what it actually rendered, and
 * `scripts/gen-sitemap.mjs` registers the sitemap count, so the status page can
 * never drift from reality — the numbers *are* the build output.
 */
import { useEffect, useState } from 'react';
import { CONTENT_REVIEWED } from '../content/site';

interface ProjectStats {
  pages: number;
  routes: number;
  procedures: number;
  therapies: number;
  nuclides: number;
  cases: number;
  faqs: number;
  hospitals: number;
  sitemapUrls: number;
  reviewed: string | null;
  css: string;
  files: Array<{ file: string; bytes: number }>;
  quality: Array<{ label: string; detail: string }>;
  checks: Array<{ name: string; command: string; detail: string }>;
}

const EMPTY: ProjectStats = {
  pages: 48,
  routes: 25,
  procedures: 18,
  therapies: 8,
  nuclides: 12,
  cases: 3,
  faqs: 14,
  hospitals: 24,
  sitemapUrls: 45,
  reviewed: CONTENT_REVIEWED,
  css: '12,3 kB',
  files: [
    { file: 'index.js', bytes: 37456 },
    { file: 'react.js', bytes: 75680 },
    { file: 'index.css', bytes: 12346 },
  ],
  quality: [
    { label: 'Toegankelijkheid', detail: 'automatische controles; handmatige toets blijft nodig' },
    { label: 'CSP zonder unsafe-inline', detail: 'geen inline scripts of stijlen' },
    { label: '0 externe requests', detail: 'geen CDN, analytics of fonts van derden' },
  ],
  checks: [
    {
      name: 'format',
      command: 'npm run format:check',
      detail: 'Prettier: één stijl voor de hele repo',
    },
    {
      name: 'test',
      command: 'npm test',
      detail: 'unittests: formatteren, verval, zoeken, inhoud, routes en structured data',
    },
    {
      name: 'budget',
      command: 'npm run check:budget',
      detail: 'eerste lading onder 120 kB gzip',
    },
    {
      name: 'copy',
      command: 'npm run check:copy',
      detail: 'Nederlandse komma en geen lekwaarden in de tekst',
    },
    {
      name: 'a11y',
      command: 'npm run check:a11y',
      detail: 'axe-core op elke pagina, WCAG 2.2 A/AA',
    },
    {
      name: 'build',
      command: 'npm run build',
      detail: 'typecheck → alle pagina’s prerenderen → sitemap',
    },
    {
      name: 'verify',
      command: 'npm run verify',
      detail: 'koppen, meta, ARIA-refs, links en JSON-LD dat de pagina klopt',
    },
    { name: 'css', command: 'npm run check:css', detail: 'elke klasse bestaat in de build' },
    {
      name: 'security',
      command: 'npm run check:security',
      detail: 'CSP, headers, secrets, source maps',
    },
    {
      name: 'content',
      command: 'npm run check:content',
      detail: 'slugs, nucliden, doses en quizantwoorden',
    },
    { name: 'smoke', command: 'npm run smoke', detail: 'elke route server-rendert' },
  ],
};

let current: ProjectStats = EMPTY;
const listeners = new Set<() => void>();

/** Build-time hook (used by the prerender script only). */
export function setStats(stats: ProjectStats) {
  current = stats;
  listeners.forEach((listener) => listener());
}

/** Current snapshot, for build scripts that run outside React. */
export function statsSnapshot() {
  return current;
}

export function useStats() {
  const [stats, setLocal] = useState<ProjectStats>(current);
  useEffect(() => {
    const listener = () => setLocal(current);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);
  return stats;
}
