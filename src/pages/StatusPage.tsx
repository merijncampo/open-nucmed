import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Fingerprint,
  GitBranch,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { useCopy } from '../lib/hooks';
import { useSeo } from '../lib/seo';
import { useStats } from '../lib/stats';
import { CASES, QUIZ_QUESTIONS } from '../content/academy';
import { COUNTS } from '../content/counts';
import { cn } from '../lib/utils';
import { SITE } from '../content/site';

const REPO = 'https://github.com/merijncampo/open-nucmed';

const START = 'npm ci && npm run dev';

const KB = (bytes: number) => `${(bytes / 1024).toFixed(1).replace('.', ',')} kB`;

/** Tiny bar chart of the weight of the shipped assets. */
function WeightBars({ files }: { files: Array<{ file: string; bytes: number }> }) {
  const [active, setActive] = useState<string | null>(null);
  const max = Math.max(...files.map((f) => f.bytes));

  return (
    <div className="space-y-3">
      {files.map((file) => {
        const percent = Math.round((file.bytes / max) * 100);
        const isActive = active === file.file;
        return (
          <button
            key={file.file}
            type="button"
            onClick={() => setActive(isActive ? null : file.file)}
            aria-pressed={isActive}
            className="group block w-full text-left"
          >
            <div className="flex items-baseline justify-between gap-3 font-mono text-2xs uppercase tracking-[0.12em]">
              <span
                className={cn('transition-colors', isActive ? 'text-jade-700' : 'text-ink-500')}
              >
                {file.file}
              </span>
              <span className="tabular-nums text-ink-700">{KB(file.bytes)}</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-100">
              <div
                className={cn(
                  'h-full rounded-full transition-[width,background-color] duration-500 ease-swift',
                  isActive ? 'bg-jade-500' : 'bg-jade-600/70 group-hover:bg-jade-600'
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          </button>
        );
      })}
      <p className="pt-1 text-2xs leading-relaxed text-ink-400">
        Gzip-gewichten van de daadwerkelijke build. Klik een balk voor nadruk; verder is er niets te
        meten — er is geen tracker.
      </p>
    </div>
  );
}

/** Rotating question → answer card, keyboard operable. */
function DisclosureDemo() {
  const items = [
    {
      q: 'Wat is een tracer?',
      a: 'Een radioactief gelabelde stof die zich aan een proces in het lichaam bindt, zodat een scanner kan zien waar dat proces plaatsvindt.',
    },
    {
      q: 'Hoe lang duurt een botscan?',
      a: 'Ongeveer 3 uur in totaal: inspuiting, 2–3 uur wachten tot de tracer is opgenomen, en 20–30 minuten scannen.',
    },
    {
      q: 'Is de straling gevaarlijk?',
      a: 'De dosis is laag en most per onderzoek weer weg. Ter vergelijking: een botscan is ongeveer evenveel als een jaar natuurlijke achtergrondstraling.',
    },
  ];
  const [open, setOpen] = useState(0);

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-100 bg-white">
      {items.map((item, index) => {
        const isOpen = index === open;
        return (
          <div key={item.q} className={index > 0 ? 'border-t border-ink-100' : undefined}>
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : index)}
                aria-expanded={isOpen}
                aria-controls={`demo-panel-${index}`}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium text-ink-900 transition-colors hover:bg-global-wash/60"
              >
                {item.q}
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid h-6 w-6 shrink-0 place-items-center rounded-full border border-ink-200 text-ink-500 transition-transform duration-300',
                    isOpen && 'rotate-45 border-jade-500 text-jade-700'
                  )}
                >
                  +
                </span>
              </button>
            </h3>
            <div
              id={`demo-panel-${index}`}
              hidden={!isOpen}
              className="px-4 pb-4 text-xs leading-relaxed text-ink-600"
            >
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function StatusPage() {
  const stats = useStats();
  const { copied, copy } = useCopy();
  const [filter, setFilter] = useState<'alles' | 'patiënt' | 'academie'>('alles');

  useSeo({
    title: 'Ontwikkelaars & projectstatus',
    description:
      'Live kwaliteitscijfers van deze build: voorgerenderde pagina’s, gewichten, securityheaders en de checks die elke commit doorstaat.',
    path: '/status',
    noindex: true,
  });

  const capability = useMemo(
    () => [
      {
        id: 'patiënt',
        label: 'Patiëntinformatie',
        detail: `${COUNTS.procedures} onderzoeken, ${COUNTS.therapies} therapieën, voorbereiding en nazorg`,
      },
      {
        id: 'academie',
        label: 'Academie',
        detail: `${CASES.length} casussen, ${QUIZ_QUESTIONS.length} quizvragen, isotopenlab, curriculum`,
      },
      {
        id: 'patiënt',
        label: 'Kennisbank',
        detail: `${stats.nuclides} nucliden met halveringstijd, emissie en productie`,
      },
      {
        id: 'academie',
        label: 'Zoeken',
        detail: 'één index over alle modules, met ⌘K vanaf elke pagina',
      },
    ],
    [stats.nuclides]
  );

  const visible = filter === 'alles' ? capability : capability.filter((c) => c.id === filter);

  return (
    <>
      <PageHeader
        eyebrow="Open source · MIT"
        title="Onder de"
        accent="motorkap"
        description="Een statische site zonder server, cookies of trackers. Hieronder de cijfers van de build die je nu bekijkt — en de poorten waar elke commit doorheen moet."
        breadcrumbs={[{ label: 'Projectstatus' }]}
      />

      <div className="wrap space-y-14 py-12 sm:py-16">
        {/* Live metrics ------------------------------------------------ */}
        <section aria-labelledby="cijfers">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-2xs uppercase tracking-[0.16em] text-jade-700">
                Live uit de build
              </p>
              <h2 id="cijfers" className="mt-1 text-2xl font-semibold tracking-tight text-ink-950">
                Wat er in deze build zit
              </h2>
            </div>
            <p className="font-mono text-2xs uppercase tracking-[0.12em] text-ink-400">
              bijgewerkt {stats.reviewed}
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Pagina’s', value: stats.pages, note: 'voorgerenderd' },
              { label: 'Routes', value: stats.routes, note: 'in de routetabel' },
              { label: 'Onderzoeken', value: stats.procedures, note: 'met eigen detailpagina' },
              { label: 'Therapieën', value: stats.therapies, note: 'incl. leefregels' },
              { label: 'Nucliden', value: stats.nuclides, note: 'referentietabel' },
              { label: 'Sitemap-URL’s', value: stats.sitemapUrls, note: 'noindex uitgesloten' },
            ].map((item) => (
              // Term first, then description: that is the order a definition list
              // expects (axe: definition-list). The number stays on top visually
              // because <dd> gets `order-first` in this flex column.
              <div
                key={item.label}
                className="flex flex-col rounded-2xl border border-ink-100 bg-white p-4 shadow-soft"
              >
                <dt className="order-last mt-2 text-xs font-semibold text-ink-800">{item.label}</dt>
                <dd className="contents">
                  <span className="order-first font-display text-3xl leading-none text-ink-950 tabular-nums">
                    {item.value}
                  </span>
                  <span className="order-last mt-0.5 text-2xs text-ink-400">{item.note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Weight + quality -------------------------------------------- */}
        <section className="grid gap-6 lg:grid-cols-[1.1fr_1fr]" aria-labelledby="gewicht">
          <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft sm:p-8">
            <div className="flex items-center gap-2 text-ink-500">
              <Layers size={16} aria-hidden="true" />
              <p className="font-mono text-2xs uppercase tracking-[0.16em]">Gewicht</p>
            </div>
            <h2 id="gewicht" className="mt-2 text-xl font-semibold tracking-tight text-ink-950">
              Wat de browser écht binnenhaalt
            </h2>
            <div className="mt-6">
              <WeightBars files={stats.files} />
            </div>
            <p className="mt-5 border-t border-ink-100 pt-4 text-xs leading-relaxed text-ink-500">
              Gzip-gewichten van de vier bestanden die een eerste bezoek binnenhaalt; de balken zijn
              relatief ten opzichte van het grootste bestand. Samen{' '}
              <strong className="font-semibold text-ink-800">
                {KB(stats.files.reduce((sum, file) => sum + file.bytes, 0))}
              </strong>
              , waarvan React{' '}
              {Math.round(
                ((stats.files.find((f) => f.file.startsWith('react'))?.bytes ?? 0) /
                  Math.max(
                    1,
                    stats.files.reduce((sum, file) => sum + file.bytes, 0)
                  )) *
                  100
              )}
              %. Routes, de zoekindex en de kaart laden pas wanneer je ze opent.
            </p>
          </div>

          <div className="rounded-3xl border border-jade-200 bg-jade-50/60 p-6 sm:p-8">
            <div className="flex items-center gap-2 text-jade-800">
              <ShieldCheck size={16} aria-hidden="true" />
              <p className="font-mono text-2xs uppercase tracking-[0.16em]">Kwaliteitslat</p>
            </div>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink-950">
              Geen beloftes, maar poorten
            </h2>
            <ul className="mt-5 space-y-3">
              {stats.quality.map((item) => (
                <li key={item.label} className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={16}
                    className="mt-0.5 shrink-0 text-jade-700"
                    aria-hidden="true"
                  />
                  <span className="text-sm text-ink-800">
                    <strong className="font-semibold text-ink-950">{item.label}</strong>
                    <span className="block text-xs text-ink-600">{item.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Link to="/veiligheid" className="group link-arrow mt-6">
              Hoe straling en doses worden uitgelegd
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Checks ------------------------------------------------------ */}
        <section aria-labelledby="checks">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-2xs uppercase tracking-[0.16em] text-jade-700">CI</p>
              <h2 id="checks" className="mt-1 text-2xl font-semibold tracking-tight text-ink-950">
                {stats.checks.length} poorten per commit
              </h2>
            </div>
            <p className="max-w-md text-xs leading-relaxed text-ink-500">
              Elke push en pull request naar{' '}
              <code className="rounded bg-ink-100 px-1 py-0.5 font-mono text-2xs">main</code> draait
              hetzelfde script. Faalt er één, dan gaat de wijziging niet door.
            </p>
          </div>

          <ol className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {stats.checks.map((check, index) => (
              <li
                key={check.name}
                className="rounded-2xl border border-ink-100 bg-white p-5 shadow-soft"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-jade-50 px-2 py-0.5 font-mono text-2xs uppercase tracking-[0.1em] text-jade-800">
                    <Check size={11} aria-hidden="true" /> groen
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink-950">{check.name}</p>
                <code className="mt-1 block truncate rounded bg-ink-950 px-2 py-1 font-mono text-2xs text-plate-text/80">
                  {check.command}
                </code>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">{check.detail}</p>
              </li>
            ))}
            <li className="flex flex-col justify-between rounded-2xl border border-dashed border-ink-200 bg-global-wash/50 p-5">
              <div>
                <Lock size={16} className="text-ink-500" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-ink-950">Plus OpenSSF Scorecard</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-600">
                  Wekelijks een onafhankelijke score op branch protection, token-scope en
                  dependency-hygiëne.
                </p>
              </div>
              <a
                href="https://github.com/merijncampo/open-nucmed/security"
                target="_blank"
                rel="noopener"
                className="group link-arrow mt-4"
              >
                Bekijk op GitHub
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </li>
          </ol>
        </section>

        {/* Interactive demo ------------------------------------------- */}
        <section className="grid gap-6 lg:grid-cols-[1fr_1.05fr]" aria-labelledby="demo">
          <div>
            <div className="flex items-center gap-2 text-ink-500">
              <Sparkles size={16} aria-hidden="true" />
              <p className="font-mono text-2xs uppercase tracking-[0.16em]">Interactie</p>
            </div>
            <h2 id="demo" className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
              Toegankelijk, niet alleen knap
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-600">
              Alles wat open- en dichtklapt heeft een echte knop,{' '}
              <code className="font-mono text-2xs">aria-expanded</code> en een zichtbare focusring.
              De demo hiernaast is dezelfde component als op de FAQ-pagina — probeer hem met alleen
              een toetsenbord.
            </p>
            <ul className="mt-5 space-y-2">
              {[
                'Eén <h1> per pagina, logische kopvolgorde',
                'Skip-link, focus-visible op elk element',
                'prefers-reduced-motion schakelt alle beweging uit',
                'Contrast ≥ 4,5:1, gemeten per token',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-ink-700">
                  <Check size={14} className="mt-0.5 shrink-0 text-jade-700" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <DisclosureDemo />
        </section>

        {/* Capabilities ----------------------------------------------- */}
        <section aria-labelledby="modules">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-2xs uppercase tracking-[0.16em] text-jade-700">
                Wat zit erin
              </p>
              <h2 id="modules" className="mt-1 text-2xl font-semibold tracking-tight text-ink-950">
                {visible.length} van {capability.length} modules
              </h2>
            </div>
            <div className="flex gap-1.5" role="group" aria-label="Filter modules">
              {(['alles', 'patiënt', 'academie'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setFilter(option)}
                  aria-pressed={filter === option}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-2xs font-semibold uppercase tracking-[0.1em] transition-colors',
                    filter === option
                      ? 'border-ink-900 bg-ink-950 text-global-paper'
                      : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300 hover:text-ink-900'
                  )}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-5 grid gap-3 sm:grid-cols-2">
            {visible.map((item) => (
              <li
                key={item.label}
                className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft"
              >
                <p className="text-sm font-semibold text-ink-950">{item.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">{item.detail}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Run it ----------------------------------------------------- */}
        <section
          className="overflow-hidden rounded-3xl bg-ink-950 p-6 text-global-paper sm:p-9"
          aria-labelledby="draaien"
        >
          <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <div className="flex items-center gap-2 text-jade-300">
                <Terminal size={16} aria-hidden="true" />
                <p className="font-mono text-2xs uppercase tracking-[0.16em]">Zelf draaien</p>
              </div>
              <h2 id="draaien" className="mt-2 text-2xl font-semibold tracking-tight">
                Twee commando’s, geen configuratie
              </h2>
              <p className="mt-3 max-w-prose text-sm leading-relaxed text-plate-text/70">
                Geen env-variabelen, geen database, geen API-sleutels. Node 22 of nieuwer en je hebt
                de hele site lokaal — inclusief de 45 voorgerenderde pagina’s.
              </p>

              <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 p-1.5">
                <code className="min-w-0 flex-1 truncate px-2 font-mono text-xs text-jade-200">
                  {START}
                </code>
                <button
                  type="button"
                  onClick={() => copy(START)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-2xs font-semibold text-ink-950 transition-colors hover:bg-jade-100"
                  aria-label={copied ? 'Kopieerd' : 'Kopieer commando'}
                >
                  {copied ? (
                    <Check size={12} aria-hidden="true" />
                  ) : (
                    <Copy size={12} aria-hidden="true" />
                  )}
                  {copied ? 'Gekopieerd' : 'Kopieer'}
                </button>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={REPO}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-full bg-jade-600 px-4 py-2.5 text-sm font-semibold text-plate-text transition-colors hover:bg-jade-700"
                >
                  <GitBranch size={15} aria-hidden="true" /> Naar de repository
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <a
                  href={`${REPO}/blob/main/CONTRIBUTING.md`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-plate-text transition-colors hover:border-white/40 hover:bg-white/10"
                >
                  Bijdragen
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
              <div className="flex items-center gap-2 text-plate-text/70">
                <Fingerprint size={15} aria-hidden="true" />
                <p className="font-mono text-2xs uppercase tracking-[0.14em]">Herkomst</p>
              </div>
              <dl className="mt-4 space-y-3 text-xs">
                {[
                  ['Licentie', 'MIT (code) · CC BY 4.0 (inhoud)'],
                  ['Redactie', `Medische redactie ${SITE.name}`],
                  ['Laatst nagekeken', stats.reviewed],
                  ['Beeldmateriaal', 'Synthetisch — geen patiëntdata'],
                  ['Tracking', 'Geen. Geen cookies, geen analytics'],
                ].map(([term, value]) => (
                  <div
                    key={term}
                    className="flex justify-between gap-3 border-b border-white/10 pb-2.5 last:border-0"
                  >
                    <dt className="text-plate-text/70">{term}</dt>
                    <dd className="text-right font-medium text-plate-text">{value}</dd>
                  </div>
                ))}
              </dl>
              <Link
                to="/over"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-jade-300 transition-colors hover:text-jade-200"
              >
                Over dit platform <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <Alert tone="info" title="Deze pagina is geen belofte maar een meting">
          De cijfers komen uit de build die je op dit moment bekijkt:{' '}
          <code className="font-mono text-2xs">scripts/prerender.tsx</code> telt de geschreven
          pagina’s en de sitemapgenerator telt de URL’s. De pagina zelf staat op{' '}
          <code className="font-mono text-2xs">noindex</code>: hij is voor wie de repo induikt, niet
          voor zoekmachines.
        </Alert>

        <div className="flex flex-wrap gap-3">
          <Link to="/kennisbank" className="group link-arrow">
            Naar de kennisbank <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link to="/academie" className="group link-arrow">
            Naar de academie <ArrowRight size={14} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="group link-arrow">
            Contact met de redactie <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </>
  );
}
