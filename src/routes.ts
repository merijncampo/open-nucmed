import type { ComponentType } from 'react';
// Only the fields `headFor` needs, typed structurally so this module does not pull
// the whole content layer into the entry chunk. Every route is lazy, but the head
// metadata is needed before the first paint — the titles are cheap, the bodies are
// not. `import type` guarantees these never become runtime imports.
import type { HeadIndex } from './lib/head-index';
import { SITE } from './content/site';

/**
 * Single route table shared by:
 *  - the client router (components are `lazy()`-loaded from `load`),
 *  - the prerender script (components are resolved eagerly at build time),
 *  - the sitemap generator.
 *
 * `head` is only used at build time to write static `<title>`/description tags
 * for crawlers and no-JS visitors; pages refine their own SEO via `useSeo`.
 */
interface RouteHead {
  title: string;
  description: string;
}

/** What a route contributes to the structured data in its pre-rendered HTML. */
interface RouteSchema {
  /**
   * `website` for the home page, `article` for an update, `organization` for a
   * page about the project itself (who runs it, how it is funded) and otherwise
   * a medical page.
   */
  kind?: 'website' | 'webpage' | 'article' | 'organization' | 'medical';
  /** The route whose content is the FAQ list: adds an FAQPage node. */
  faqs?: boolean;
}

interface RouteDef {
  /** React Router path. Use '*' for the not-found route. */
  path: string;
  /** Relative import of the page module. */
  load: () => Promise<{ default: ComponentType }>;
  head: RouteHead;
  /**
   * Head overrides for parameterised routes, resolved at prerender time (and on
   * the client once the page's own content module has loaded). The `index` is
   * passed in rather than imported so the route table stays free of content.
   */
  headFor?: (params: Record<string, string>, index: HeadIndex) => RouteHead | null;
  /** Structured-data metadata for the prerendered HTML. */
  schema?: RouteSchema;
  /** Excluded from the prerender pass (client-only or noindex). */
  noindex?: boolean;
  /** Included in sitemap.xml. */
  sitemap?: boolean;
}

export const ROUTES: RouteDef[] = [
  {
    path: '',
    load: () => import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
    head: {
      title: 'Helder uitgelegd',
      description:
        'Open-source kennisplatform over nucleaire geneeskunde: begrijpelijke patiëntinformatie, klinische naslag en interactieve oefenmodules.',
    },
    sitemap: true,
    schema: { kind: 'website' },
  },
  {
    path: 'onderzoeken',
    load: () => import('./pages/ProceduresPage').then((m) => ({ default: m.ProceduresPage })),
    head: {
      title: 'Onderzoeken van A–Z',
      description:
        'Alle nucleair geneeskundige onderzoeken met tracer, tijdsduur, stralingsdosis en voorbereiding.',
    },
    sitemap: true,
  },
  {
    path: 'onderzoeken/:slug',
    load: () =>
      import('./pages/ProcedureDetailPage').then((m) => ({ default: m.ProcedureDetailPage })),
    head: {
      title: 'Onderzoek',
      // Static fallback only: `headFor` replaces it with the procedure's purpose.
      description:
        'Uitleg over een nucleair geneeskundig onderzoek: wat er gebeurt, hoe u zich voorbereidt en wat u daarna kunt verwachten.',
    },
    headFor: ({ slug }, index) => {
      const procedure = index.procedures?.find((p) => p.slug === slug);
      return procedure
        ? { title: `${procedure.title} — het onderzoek`, description: procedure.purpose }
        : null;
    },
    sitemap: true,
  },
  {
    path: 'therapie',
    load: () => import('./pages/TherapyPage').then((m) => ({ default: m.TherapyPage })),
    head: {
      title: 'Radionuclidetherapie',
      description:
        'Behandelingen met radioactieve stoffen: werking, leefregels, bijwerkingen en follow-up.',
    },
    sitemap: true,
  },
  {
    path: 'voorbereiding',
    load: () => import('./pages/PreparationPage').then((m) => ({ default: m.PreparationPage })),
    head: {
      title: 'Voorbereiding op uw onderzoek',
      description: 'Interactieve checklist per onderzoek: nuchter, medicatie, kleding en nazorg.',
    },
    sitemap: true,
  },
  {
    path: 'veiligheid',
    load: () => import('./pages/SafetyPage').then((m) => ({ default: m.SafetyPage })),
    head: {
      title: 'Stralingsveiligheid na een onderzoek',
      description: 'ALARA, dosisvergelijking en praktische leefregels na diagnostiek en therapie.',
    },
    sitemap: true,
  },
  {
    path: 'faq',
    load: () => import('./pages/FaqPage').then((m) => ({ default: m.FaqPage })),
    head: {
      title: 'Veelgestelde vragen',
      description: 'Antwoorden over straling, voorbereiding, zwangerschap en nazorg.',
    },
    sitemap: true,
    schema: { faqs: true },
  },
  {
    path: 'zoeken',
    load: () => import('./pages/SearchPage').then((m) => ({ default: m.SearchPage })),
    head: {
      title: 'Zoeken',
      description:
        'Doorzoek alle onderzoeken, therapieën, isotopen, begrippen en veelgestelde vragen op één plek.',
    },
    noindex: true,
  },
  {
    path: 'locaties',
    load: () => import('./pages/LocationsPage').then((m) => ({ default: m.LocationsPage })),
    head: {
      title: 'Afdelingen nucleaire geneeskunde in Nederland',
      description: 'Interactieve kaart met nucleair geneeskundige afdelingen in Nederland.',
    },
    sitemap: true,
  },
  {
    path: 'praktisch',
    load: () => import('./pages/PracticalPage').then((m) => ({ default: m.PracticalPage })),
    head: {
      title: 'Praktische informatie',
      description: 'Duur, parkeren, kleding, kosten en wat u meeneemt naar uw afspraak.',
    },
    sitemap: true,
  },
  {
    path: 'contact',
    load: () => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
    head: {
      title: 'Contact & feedback',
      description: 'Meld een correctie of stel een vraag aan de redactie.',
    },
    sitemap: true,
  },
  {
    path: 'updates',
    load: () => import('./pages/UpdatesPage').then((m) => ({ default: m.UpdatesPage })),
    head: {
      title: 'Redactionele updates',
      description: 'Wijzigingen in richtlijnen, veiligheidsadviezen en platformreleases.',
    },
    sitemap: true,
  },
  {
    path: 'updates/:id',
    load: () => import('./pages/UpdatesPage').then((m) => ({ default: m.UpdateDetailPage })),
    head: {
      title: 'Update',
      // Fallback only: `headFor` uses the real summary. A bad id must still pass.
      description:
        'Redactionele toelichting bij een inhoudelijke wijziging: wat er veranderde, waarom, en wat dat betekent voor de pagina.',
    },
    headFor: ({ id }, index) => {
      const update = index.updates?.find((u) => u.id === id);
      return update ? { title: update.title, description: update.summary } : null;
    },
    sitemap: true,
    schema: { kind: 'article' },
  },
  {
    path: 'vacatures',
    load: () => import('./pages/VacanciesPage').then((m) => ({ default: m.VacanciesPage })),
    head: {
      title: 'Vacatures in de nucleaire geneeskunde',
      description: 'Openstaande posities bij Nederlandse nucleair geneeskundige afdelingen.',
    },
    sitemap: true,
  },
  {
    path: 'over',
    load: () => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
    head: {
      title: `Over ${SITE.name}`,
      description: 'Waarom dit platform bestaat, hoe de redactie werkt en welke principes gelden.',
    },
    sitemap: true,
  },
  {
    path: 'samenwerken',
    load: () => import('./pages/PartnersPage').then((m) => ({ default: m.PartnersPage })),
    head: {
      title: 'Samenwerken en steunen',
      description:
        'Steun dit platform met tijd of geld zonder de inhoud te beïnvloeden: reviewen, bijdragen, hergebruiken of doneren via een publiek grootboek.',
    },
    sitemap: true,
    schema: { kind: 'organization' },
  },
  {
    path: 'status',
    load: () => import('./pages/StatusPage').then((m) => ({ default: m.StatusPage })),
    head: {
      title: 'Ontwikkelaars & projectstatus',
      description:
        'Live kwaliteitscijfers van deze build: voorgerenderde pagina’s, gewichten, securityheaders en de checks die elke commit doorstaat.',
    },
    noindex: true,
  },
  {
    path: 'beveiliging',
    load: () => import('./pages/SecurityPage').then((m) => ({ default: m.SecurityPage })),
    head: {
      title: 'Beveiligingscentrum en privacy',
      description:
        'Wat deze site technisch doet met uw verbinding, uw gegevens en uw instellingen — en hoe u dat zelf controleert.',
    },
    sitemap: true,
  },
  {
    path: 'privacy',
    load: () => import('./pages/AboutPage').then((m) => ({ default: m.PrivacyPage })),
    head: {
      title: 'Privacy & disclaimer',
      description: 'Geen tracking, geen accounts en een helder medisch voorbehoud.',
    },
    sitemap: true,
  },
  {
    path: 'kennisbank',
    load: () => import('./pages/KnowledgeBasePage').then((m) => ({ default: m.KnowledgeBasePage })),
    head: {
      title: 'Kennisbank',
      description: 'Isotopen, protocollen, begrippen en veiligheidskaders.',
    },
    sitemap: true,
  },
  {
    path: 'kennisbank/isotopen',
    load: () =>
      import('./pages/KnowledgeBasePage').then((m) => ({ default: m.IsotopeReferencePage })),
    head: {
      title: 'Isotopenreferentie',
      description: 'Halveringstijden, emissies en klinisch gebruik van radionucliden.',
    },
    sitemap: true,
  },
  {
    path: 'academie',
    load: () => import('./pages/AcademyPage').then((m) => ({ default: m.AcademyPage })),
    head: {
      title: 'Academie voor nucleaire geneeskunde',
      description: 'Synthetische casussen, isotopenlab en toetsvragen voor studenten en AIOS.',
    },
    sitemap: true,
  },
  {
    path: 'academie/:module',
    load: () => import('./pages/AcademyModulePage').then((m) => ({ default: m.AcademyModulePage })),
    head: {
      title: 'Academiemodule',
      // Fallback only; `headFor` supplies the title and goal of the real module.
      description:
        'Een module uit de academie: lessen met één ding om te onthouden en een oefening per les.',
    },
    headFor: ({ module }, index) => {
      const found = index.modules?.find((m) => m.slug === module);
      return found ? { title: `${found.title} — module`, description: found.description } : null;
    },
    sitemap: true,
  },
  {
    path: 'academie/:module/:lesson',
    load: () => import('./pages/LessonPage').then((m) => ({ default: m.LessonPage })),
    head: {
      title: 'Les',
      description: 'Een les uit de academie, met oefening en begrippen.',
    },
    headFor: ({ module, lesson }, index) => {
      const found = index.lessons?.find((l) => l.moduleSlug === module && l.slug === lesson);
      return found ? { title: `${found.title} — les`, description: found.goal } : null;
    },
    sitemap: true,
  },
  {
    path: 'academie/casussen',
    load: () => import('./pages/CasesPage').then((m) => ({ default: m.CasesPage })),
    head: {
      title: 'Casusbibliotheek',
      description: 'Oefen met synthetische PET/CT- en SPECT-casussen en leerpunten.',
    },
    sitemap: true,
  },
  {
    path: 'academie/casussen/:id',
    load: () => import('./pages/CasesPage').then((m) => ({ default: m.CaseDetailPage })),
    head: {
      title: 'Casus',
      // Fallback only; `headFor` supplies the indication of the real case.
      description:
        'Synthetische casus met bevindingen, impressie en leerpunten — om patroonherkenning te oefenen zonder patiëntgegevens.',
    },
    headFor: ({ id }, index) => {
      const teachingCase = index.cases?.find((c) => c.id === id);
      return teachingCase
        ? { title: `${teachingCase.title}`, description: teachingCase.indication }
        : null;
    },
    sitemap: true,
  },
  {
    path: 'academie/isotopen',
    load: () => import('./pages/IsotopeLabPage').then((m) => ({ default: m.IsotopeLabPage })),
    head: {
      title: 'Isotopenlab',
      description: 'Bereken verval, activiteit en halveringstijd interactief.',
    },
    sitemap: true,
  },
  {
    path: 'academie/hotlab',
    load: () => import('./pages/HotlabPage').then((m) => ({ default: m.HotlabPage })),
    head: {
      title: 'Hotlab-simulator: elutie en labeling',
      description:
        'Doorloop een 99mTc-labeling: laat de generator uitgroeien, elueer, label en zie rendement, radiochemische zuiverheid en de extra dosis van vrij per technetaat.',
    },
    sitemap: true,
  },
  {
    path: 'biodistributie',
    load: () =>
      import('./pages/BiodistributionPage').then((m) => ({ default: m.BiodistributionPage })),
    head: {
      title: 'Biodistributie in de tijd',
      description:
        'Scroll van injectie naar 24 uur en zie hoe vijf tracers zich verdelen, stapelen en uitscheiden — met de fysica van het verval en de valkuilen per orgaan.',
    },
    sitemap: true,
  },
  {
    path: 'academie/quiz',
    load: () => import('./pages/QuizPage').then((m) => ({ default: m.QuizPage })),
    head: {
      title: 'Kennisquiz nucleaire geneeskunde',
      description:
        'Kennisquiz over fysica, interpretatie, veiligheid en therapie. Bij elk antwoord direct uitleg, zonder account.',
    },
    sitemap: true,
  },
  {
    // Appended, never inserted: the router test asserts that adding a route does
    // not shift the ones after it, and the quiz page sits before the catch-all.
    path: 'dagvraag',
    load: () => import('./pages/DailyPage').then((m) => ({ default: m.DailyPage })),
    head: {
      title: 'Dagvraag nucleaire geneeskunde',
      description:
        'Elke dag één vraag over nucleaire geneeskunde, dezelfde voor iedereen. Antwoord, lees de uitleg en deel uw score zonder het antwoord te verklappen.',
    },
    sitemap: true,
  },
  {
    path: 'is-het-al-tijd',
    load: () => import('./pages/WorkClockPage').then((m) => ({ default: m.WorkClockPage })),
    head: {
      title: 'Is het al tijd om te werken?',
      description: 'Een speelse klok voor een voorbeeldwerkdag in de nucleaire geneeskunde.',
    },
    sitemap: true,
    schema: { kind: 'webpage' },
  },
  {
    path: 'over/github',
    load: () =>
      import('./pages/GithubDecisionsPage').then((m) => ({ default: m.GithubDecisionsPage })),
    head: {
      title: 'Waarom deze repo zo is ingesteld',
      description:
        'GitHub-functies die bewust uit staan, met de reden en het moment waarop dat verandert: merge queue, wiki, pull_request_target en immutable releases.',
    },
    sitemap: true,
  },
  {
    path: '*',
    load: () => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
    head: {
      title: 'Pagina niet gevonden',
      description:
        'Deze pagina bestaat niet of is verplaatst. Ga terug naar de startpagina, of zoek direct in alle onderzoeken, therapieën en begrippen.',
    },
    noindex: true,
  },
];

/** Legacy/alias paths kept working for old links and bookmarks. */
export const ALIASES: { path: string; to: RouteDef['path'] }[] = [
  { path: 'wat-is-ng', to: '' },
  { path: 'quiz', to: 'academie/quiz' },
  { path: 'academie/anatomie', to: 'biodistributie' },
  { path: 'academie/dosimetrie', to: 'academie/isotopen' },
  { path: 'academie/pacs', to: 'academie/casussen' },
];
