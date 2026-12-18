/** A small, human-curated entry point for tools reading the public site.
 * This is a directory, not a clinical source or a promise of AI indexing.
 */
export const LLMS_LINKS = [
  {
    path: '/onderzoeken',
    label: 'Onderzoeken',
    description: 'Patiëntinformatie over onderzoeken.',
  },
  {
    path: '/voorbereiding',
    label: 'Voorbereiding',
    description: 'Voorbereiding op een onderzoek.',
  },
  {
    path: '/therapie',
    label: 'Behandelingen',
    description: 'Informatie over radionuclidetherapie.',
  },
  {
    path: '/veiligheid',
    label: 'Veiligheid',
    description: 'Informatie over straling en veiligheid.',
  },
  { path: '/faq', label: 'Veelgestelde vragen', description: 'Antwoorden op veelgestelde vragen.' },
  { path: '/academie', label: 'Academie', description: 'Onderwijs en oefenmateriaal.' },
  { path: '/kennisbank', label: 'Kennisbank', description: 'Naslag over nucleaire geneeskunde.' },
  {
    path: '/over',
    label: 'Over het platform',
    description: 'Doel en achtergrond van het platform.',
  },
  { path: '/updates', label: 'Updates', description: 'Redactionele updates.' },
  { path: '/privacy', label: 'Privacy', description: 'Privacy en disclaimer.' },
] as const;

export function buildLlmsText(siteUrl: string): string {
  const base = siteUrl.replace(/\/+$/, '');
  const links = LLMS_LINKS.map(
    ({ path, label, description }) => `- [${label}](${base}${path}): ${description}`
  );
  return [
    '# Nucleaire Geneeskunde Info',
    '',
    '> OpenNucMed is een Nederlandstalig kennisplatform voor patiënten en onderwijs over nucleaire geneeskunde.',
    '',
    'De informatie is bedoeld voor algemene voorlichting en onderwijs, niet als persoonlijk medisch advies. Volg altijd de instructies van uw eigen behandelteam.',
    '',
    '## Pagina’s',
    '',
    ...links,
    '',
    `Volledige sitemap: ${base}/sitemap.xml`,
    '',
  ].join('\n');
}
