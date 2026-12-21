/** General reference organisations; not evidence of a source or review per study. */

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
      'De weergegeven waarden zijn indicatief. Specifieke bronnen zijn niet per onderzoek vastgelegd; waarden kunnen per protocol verschillen.',
  },
  {
    id: 'radionuclides',
    scope: 'Halveringstijden, emissie en energieën',
    institution: 'NNDC, Brookhaven National Laboratory',
    kind: 'NuDat-databank met kerngegevens',
    links: [{ label: 'nndc.bnl.gov', href: 'https://www.nndc.bnl.gov/' }],
    note:
      'NuDat is een mogelijke referentie voor kerngegevens. Raadpleeg de databank om individuele waarden te controleren.',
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
      'Raadpleeg ANVS voor Nederlandse regelgeving en voorlichting. Volg de instructies van uw eigen afdeling.',
  },
];

/**
 * The honest statement about what this platform is not.
 *
 * Rendered on /over and next to the sources. A reader who takes a dose from this
 * site and skips their own protocol has been failed by us, not by their hospital.
 */
export const SOURCE_DISCLAIMER =
  'Deze site is educatief en geen medisch hulpmiddel. De waarden zijn indicatief, geen protocol en geen persoonlijk advies. Volg altijd de instructies van uw eigen nucleair geneeskundige afdeling.';
