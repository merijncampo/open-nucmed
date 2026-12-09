/**
 * Samenwerken en steunen — de enige plek waar het platform om geld of tijd vraagt.
 *
 * Twee regels die zwaarder wegen dan de rest, en die ook in de tests staan:
 *
 *  1. **Geen verzonnen betaalgegevens.** Een donatieknop die naar een niet-bestaand
 *     rekeningnummer of een dood Merchant-of-Record-profiel leidt, is erger dan geen
 *     knop: iemand die wil geven verliest zijn vertrouwen in de rest van de site.
 *     Daarom staat hier `OPEN_COLLECTIVE` als *configuratie*: pas als er een echte
 *     slug is ingevuld, verschijnt er een doneerlink. Zolang dat niet zo is, zegt de
 *     pagina eerlijk dat online geven nog niet aan staat en wat er wél kan
 *     (issues, code, reviewen, materiaal hergebruiken).
 *  2. **Geen sponsor die de inhoud kan kopen.** De site is vendor-neutraal; dat is
 *     een belofte in /over. Een donatie van een camerafabrikant mag daarom nooit
 *     invloed geven op een dosis, een protocol of een casus. Wat een partij wél
 *     terugkrijgt, staat hieronder letterlijk — inclusief wat níet.
 */

export interface FundingChannel {
  id: string;
  /** Wordt een link als `configured` true is, anders een regel tekst. */
  label: string;
  href?: string;
  /** "eenmalig", "maandelijks", "materiaal", … */
  detail: string;
  /** True als er een echte bestemming is ingevuld. */
  configured: boolean;
}

/**
 * Eén knop om de sponsorlink aan te zetten.
 *
 * Open Collective is gekozen boven een losse betaallink omdat een publiek grootboek
 * precies past bij een transparant medisch project: elke inkomst en uitgave is
 * zichtbaar, ook voor een ziekenhuis dat wil weten waar het aan bijdraagt. Vul de
 * slug in (`open_collective: 'open-nucmed'`) en de knop verschijnt op /samenwerken
 * en in de footer; de test `tests/funding.test.ts` bewaakt dat er geen halve of
 * ongeldige link in de build belandt.
 */
export const OPEN_COLLECTIVE: { slug: string | null } = { slug: null };

/** Waar het geld van een gift naartoe gaat. Concreet, geen percentages. */
export const FUNDING_ALLOCATION = [
  {
    title: 'Hosting en domein',
    body: 'De site is statisch en self-hostbaar, dus de kosten zijn klein en voorspelbaar: domein, CDN en de CI-minuten voor de poorten bij elke commit.',
  },
  {
    title: 'Medische review',
    body: 'Een nucleair geneeskundige en een technoloog lezen elke inhoudelijke wijziging na. Dat is de duurste en belangrijkste kostenpost, en de enige die de kwaliteit echt bepaalt.',
  },
  {
    title: 'Toegankelijkheid en vertaling',
    body: 'Screening met echte gebruikers, ondertitels bij uitlegvideo’s en het vertalen van patiëntpagina’s naar het Engels voor internationale samenwerking.',
  },
  {
    title: 'Ontwikkeling',
    body: 'Nieuwe modules, het onderhoud van de poorten en het up-to-date houden van de afhankelijkheden. Geen salarissen: dit is een open-sourceproject met bijdragers.',
  },
];

/** Wat een steunende partij wel en niet krijgt. */
export const FUNDING_TERMS = {
  gets: [
    'Naam en logo op /samenwerken, in de volgorde van binnenkomst.',
    'Vermelding in de release notes bij een versie waar u aan bijdroeg.',
    'Een kwartaalupdate over wat er met de bijdrage is gebeurd.',
  ],
  neverGets: [
    'Invloed op een dosis, protocol, casus of veiligheidsadvies.',
    'Een logo in de buurt van klinische inhoud, of op een patiëntpagina.',
    'Het recht om inhoud te verwijderen of te wijzigen.',
    'Exclusiviteit: de licentie blijft MIT, voor iedereen.',
  ],
};

export const FUNDING_CHANNELS: FundingChannel[] = [
  {
    id: 'open-collective',
    label: 'Maandelijks of eenmalig via Open Collective',
    href: OPEN_COLLECTIVE.slug
      ? `https://opencollective.com/${OPEN_COLLECTIVE.slug}`
      : undefined,
    detail: 'Publiek grootboek: elke inkomst en uitgave is zichtbaar.',
    configured: Boolean(OPEN_COLLECTIVE.slug),
  },
  {
    id: 'review',
    label: 'Reviewen zonder te betalen',
    href: 'https://github.com/merijncampo/open-nucmed/issues/new?template=medische-fout.yml',
    detail: 'De goedkoopste en meest waardevolle bijdrage: één dosis of leefregel nalopen.',
    configured: true,
  },
  {
    id: 'code',
    label: 'Code of inhoud bijdragen',
    href: 'https://github.com/merijncampo/open-nucmed/blob/main/CONTRIBUTING.md',
    detail: 'Van een typefout tot een hele academiemodule; de poorten staan in CONTRIBUTING.md.',
    configured: true,
  },
  {
    id: 'reuse',
    label: 'Het platform hergebruiken',
    href: 'https://github.com/merijncampo/open-nucmed#self-hosting',
    detail: 'Zet uw eigen afdeling online met één Docker-commando. Ook dat is steun.',
    configured: true,
  },
];

// ---------------------------------------------------------------------------
// Samenwerkingen
// ---------------------------------------------------------------------------

export type PartnerStatus = 'actief' | 'gezocht' | 'voorstel';

export interface PartnerTrack {
  id: string;
  /** Titel zoals hij op de pagina staat. */
  title: string;
  /** "Wat wij vragen" — één zin, concreet. */
  ask: string;
  /** "Wat u krijgt" — één zin, concreet en zonder overdrijving. */
  gives: string;
  /** Hoe lang een eerste samenwerking duurt. */
  duration: string;
  status: PartnerStatus;
}

/**
 * De sporen waarin een ziekenhuis, opleiding of leverancier kan aanhaken.
 *
 * 'actief' is gereserveerd voor samenwerkingen die écht lopen. Er staat er nu geen
 * op, en dat is de eerlijke stand: een logo dat "in samenwerking met" suggereert
 * terwijl er niets is afgesproken, is precies het soort detail dat een
 * communicatieafdeling van een ziekenhuis als eerste controleert.
 */
export const PARTNER_TRACKS: PartnerTrack[] = [
  {
    id: 'reviewraad',
    title: 'Reviewraad',
    ask: 'Een nucleair geneeskundige of technoloog die per kwartaal twee pagina’s naleest.',
    gives: 'Naam en functie op de pagina, en een directe stem in wat er wordt uitgelegd.',
    duration: 'doorlopend, ongeveer 2 uur per kwartaal',
    status: 'gezocht',
  },
  {
    id: 'afdeling',
    title: 'Afdelingstoets',
    ask: 'Een afdeling die haar eigen voorbereidingsbrief naast onze checklist legt.',
    gives: 'Een gecontroleerde vergelijking, en wijzigingen die u zelf kunt terugvoeren in uw brief.',
    duration: 'eenmalig, ongeveer 1 uur',
    status: 'gezocht',
  },
  {
    id: 'opleiding',
    title: 'Opleiding',
    ask: 'Een opleiding tot MBRT of AIOS die de casusbibliotheek in een les gebruikt.',
    gives: 'Casussen op maat en een export van de quizresultaten per onderwerp.',
    duration: 'een semester, jaarlijks verlengbaar',
    status: 'gezocht',
  },
  {
    id: 'techniek',
    title: 'Techniek',
    ask: 'Een developer of designer die één module bouwt of onderhoudt.',
    gives: 'Review door de maintainer, en uw naam in de release notes.',
    duration: 'een module, in uw eigen tempo',
    status: 'gezocht',
  },
  {
    id: 'leverancier',
    title: 'Steunende leverancier',
    ask: 'Een leverancier die het platform wil steunen zonder invloed op de inhoud.',
    gives: 'Vermelding op /samenwerken, met de voorwaarden hieronder.',
    duration: 'per jaar, opzegbaar',
    status: 'voorstel',
  },
];

/**
 * De regel die een ziekenhuis, opleiding of leverancier als eerste wil weten:
 * wat gebeurt er met mijn naam, en wat mag ik niet?
 */
export const PARTNER_PRINCIPLES = [
  {
    title: 'Inhoud is nooit te koop',
    body: 'Een dosis, protocol, casus of leefregel verandert alleen op grond van een bron en een review — nooit op grond van een bijdrage.',
  },
  {
    title: 'Geen patiëntdata, ooit',
    body: 'De casussen zijn synthetisch. Een samenwerking waarbij scanmateriaal wordt gedeeld, gaat niet door: dat is precies waar dit platform niet voor is.',
  },
  {
    title: 'Uw naam, uw goedkeuring',
    body: 'Een logo of citaat plaatsen we pas na uw schriftelijke akkoord, en het staat nooit naast klinische inhoud.',
  },
  {
    title: 'MIT blijft MIT',
    body: 'Wat u ook bijdraagt: de licentie verandert niet. Uw eigen aanpassingen mag u niet delen, de basis blijft vrij voor iedereen.',
  },
];

/** Het e-mailadres voor samenwerking, los van de redactie. */
export const PARTNER_EMAIL = 'samenwerken@open-nucmed.org';
