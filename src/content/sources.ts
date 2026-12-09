/**
 * Where the clinical content comes from.
 *
 * The site asks readers to trust it with doses, waiting times and safety rules,
 * and until now the only answer to "says who?" was a line in the footer
 * ("bron: OpenNucMed · educatief"). That is not an answer. A hospital that adopts
 * this platform needs to see which bodies the numbers rest on, in what kind of
 * document, and that the doses are population-level estimates rather than a
 * protocol.
 *
 * Deliberately *not* fabricated detail: no invented document numbers, no
 * "version 2.1, 2024" that nobody verified, and no link to a PDF that may have
 * moved. These are the organisations and the type of publication, which is what
 * a clinician needs to find the source themselves — and what a reviewer needs to
 * disagree with us in the right place.
 */

export interface SourceGroup {
  id: string;
  /** What this group underpins, in the reader's words. */
  scope: string;
  institution: string;
  /** Type of publication, not a fabricated title. */
  kind: string;
  /** The sites that host it. Shown as link text, verified to be the body's own. */
  links: { label: string; href: string }[];
  note?: string;
}

export const SOURCES: SourceGroup[] = [
  {
    id: 'doses',
    scope: 'Effectieve doses per onderzoek',
    institution: 'ICRP',
    kind: 'Publicaties 103, 128 en 106 (effectieve dosis en biokinetische modellen)',
    links: [{ label: 'icrp.org', href: 'https://www.icrp.org/' }],
    note:
      'De mSv-waarden zijn populatiegemiddelden voor een standaardpatiënt. Een afdeling met een ander protocol, een andere activiteit of een andere camera komt op andere getallen uit.',
  },
  {
    id: 'radionuclides',
    scope: 'Halveringstijden, emissie en energieën',
    institution: 'NNDC, Brookhaven National Laboratory',
    kind: 'NuDat-databank met kerngegevens',
    links: [{ label: 'nndc.bnl.gov', href: 'https://www.nndc.bnl.gov/' }],
    note:
      'De fysische constanten in het isotopenlab en de hotlab-simulator komen uit deze databank; de berekeningen zelf staan in src/lib/decay.ts en src/lib/hotlab.ts en zijn getest.',
  },
  {
    id: 'procedures',
    scope: 'Voorbereiding, verloop en leefregels',
    institution: 'EANM en NVNG',
    kind: 'Procedure-richtlijnen en leefregeladviezen',
    links: [
      { label: 'eanm.org', href: 'https://www.eanm.org/' },
      { label: 'nvng.nl', href: 'https://www.nvng.nl/' },
    ],
    note:
      'Elke pagina zegt het zelf ook: lokale protocollen gaan altijd voor. Deze site vervangt de instructie van uw eigen afdeling niet.',
  },
  {
    id: 'safety',
    scope: 'Stralingsbescherming en leefregels thuis',
    institution: 'Autoriteit Nucleaire Veiligheid en Stralingsbescherming (ANVS)',
    kind: 'Regelgeving en publieksvoorlichting over straling',
    links: [{ label: 'anvs.nl', href: 'https://www.anvs.nl/' }],
    note:
      'De wettelijke kaders en dosislimieten zijn Nederlands; de leefregels op deze site zijn de gebruikelijke adviezen, niet de wettelijke tekst.',
  },
];

/**
 * The honest statement about what this platform is not.
 *
 * Rendered on /over and next to the sources. A reader who takes a dose from this
 * site and skips their own protocol has been failed by us, not by their hospital.
 */
export const SOURCE_DISCLAIMER =
  'Deze site is educatief en geen medisch hulpmiddel. De waarden zijn populatiegemiddelden uit openbare bronnen, geen protocol en geen persoonlijk advies. Volg altijd de instructies van uw eigen nucleair geneeskundige afdeling.';
