import type { EditorialRecord } from '../lib/editorial-quality';

/**
 * Dit register beschrijft uitsluitend vastgelegde bron- en reviewinformatie.
 * Een bronvermelding voor één passage betekent niet dat de rest van de inhoud
 * is gecontroleerd. Geen reviewers worden zonder verstrekte gegevens ingevuld.
 */
export const EDITORIAL_RECORDS: EditorialRecord[] = [
  {
    id: 'les:stralingsfysica/verval-en-activiteit',
    titel: 'Verval, activiteit en de wet van Becquerel',
    versie: null,
    laatstGewijzigd: null,
    volgendeReviewUiterlijk: null,
    vertrouwensniveau: 'N1',
    risicoklasse: 'onbekend',
    opsteller: null,
    bronnen: [
      {
        bronId: 'iaea-radiopharmaceuticals-production-availability-section-d-8',
        titel: 'Radiopharmaceuticals: Production and Availability',
        uitgever: 'International Atomic Energy Agency',
        url: 'https://www.iaea.org/sites/default/files/gc/gc51inf-3-att2_en.pdf',
        passage: 'Section D, paragraph 8: technetium-99m has a half-life of 6 hours.',
        geraadpleegd: '2026-12-06',
        claimInBronGecontroleerd: true,
      },
    ],
    reviews: [],
    changelog: [],
  },
];
