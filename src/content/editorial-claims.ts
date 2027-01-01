import type { EditorialClaim } from '../lib/editorial-claims';

/** Een bronkoppeling geldt alleen voor het vastgelegde fragment, niet de hele les. */
export const EDITORIAL_CLAIMS: EditorialClaim[] = [
  {
    id: 'tc99m-halveringstijd-les-verval-en-activiteit',
    inhoudId: 'les:stralingsfysica/verval-en-activiteit',
    locatie: '/paragraphs/3',
    tekst: '99mTc een halveringstijd van zes uur heeft',
    risico: 'onbekend',
    risicoOnderbouwing: 'Een inhoudelijke risicoclassificatie is nog niet vastgesteld.',
    verwijzingen: [
      {
        bronId: 'iaea-radiopharmaceuticals-production-availability-section-d-8',
        passage: 'Section D, paragraph 8: technetium-99m has a half-life of 6 hours.',
        gecontroleerd: true,
      },
    ],
  },
];
