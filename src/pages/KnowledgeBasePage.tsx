import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Atom, BookA, Search } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState } from '../components/ui/Feedback';
import { ContactCta } from '../components/shared/ContactCta';
import { Tabs } from '../components/ui/Overlay';
import { RADIONUCLIDES } from '../content/radionuclides';
import { GLOSSARY } from '../content/library';
import { formatDuration } from '../lib/decay';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

const CATEGORIES = [
  {
    title: 'Isotopenreferentie',
    to: '/kennisbank/isotopen',
    description: 'Halveringstijden, emissies en klinisch gebruik van twaalf radionucliden.',
  },
  {
    title: 'Onderzoeken',
    to: '/onderzoeken',
    description: 'Alle diagnostische protocollen met tracer, activiteit en voorbereiding.',
  },
  {
    title: 'Therapieën',
    to: '/therapie',
    description: 'Radionuclidetherapie met werkingsmechanisme en leefregels.',
  },
  {
    title: 'Stralingsveiligheid',
    to: '/veiligheid',
    description: 'Dosisvergelijking, ALARA en praktische leefregels.',
  },
];

export function KnowledgeBasePage() {
  useSeo({
    title: 'Kennisbank',
    description:
      'Doorzoekbare kennisbank over nucleaire geneeskunde: isotopen, onderzoeken, therapieën en stralingsveiligheid.',
    path: '/kennisbank',
  });

  return (
    <>
      <PageHeader
        eyebrow="Naslag"
        title="Kennis"
        accent="bank"
        breadcrumbs={[{ label: 'Kennisbank' }]}
        description="Klinische naslag naast patiëntinformatie: iso­topen, protocollen en veiligheidskaders — met dezelfde heldere toon."
        meta={
          <>
            <span className="chip-jade">{RADIONUCLIDES.length} nucliden</span>
            <span className="chip">open data</span>
          </>
        }
      />

      <div className="wrap py-12 sm:py-16">
        <div className="grid gap-4 sm:grid-cols-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.to}
              to={cat.to}
              className="group rounded-3xl border border-ink-100 bg-white p-6 shadow-plate transition-all duration-300 hover:-translate-y-1 hover:border-jade-200 hover:shadow-plate-hover"
            >
              <h2 className="text-lg font-display font-extrabold text-ink-950 tracking-tight">
                {cat.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{cat.description}</p>
              <span className="mt-4 flex items-center gap-1 text-xs font-semibold text-jade-700">
                Openen{' '}
                <ArrowRight size={13} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        <GlossarySection />
        <IsotopeTable />
        <div className="mt-12">
          <ContactCta
            title="Ontbreekt er een nuclide of begrip?"
            body="De kennisbank groeit met bijdragen van technologen, fysici en AIOS. Meld een aanvulling met bron en toepassing."
            subject="Aanvulling kennisbank"
            page="Kennisbank"
            issuePath="/kennisbank"
          />
        </div>
      </div>
    </>
  );
}

/** Plain-language glossary of the jargon used across the platform. */
function GlossarySection() {
  const [query, setQuery] = useState('');

  const terms = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLOSSARY;
    return GLOSSARY.filter((t) => `${t.term} ${t.definition} ${t.unit}`.toLowerCase().includes(q));
  }, [query]);

  return (
    <section className="mt-16" aria-labelledby="glossary">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Begrippen</span>
          <h2
            id="glossary"
            className="mt-2 text-2xl font-display font-extrabold text-ink-950 tracking-tight"
          >
            Woordenlijst
          </h2>
        </div>
        <div className="relative w-full max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-350"
            aria-hidden="true"
          />
          <label htmlFor="glossary-search" className="sr-only">
            Zoek een begrip
          </label>
          <input
            id="glossary-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Zoek een begrip…"
            className="field pl-9"
          />
        </div>
      </div>

      {terms.length === 0 ? (
        <EmptyState
          icon={<BookA size={22} />}
          title="Geen begrippen gevonden"
          description={`Niets gevonden voor “${query}”.`}
        />
      ) : (
        <dl className="grid gap-3 sm:grid-cols-2">
          {terms.map((entry) => (
            // A <dt> may not be wrapped in a <div> (axe: dlitem). The unit moves into
            // the term itself, which also reads better in a screen reader: "SUV,
            // eenheid" instead of a stray span after the term.
            <div key={entry.term} className="rounded-2xl border border-ink-100 bg-white p-5">
              <dt className="text-base font-semibold text-ink-950">
                {entry.term}
                {entry.unit ? (
                  <span className="ml-2 font-mono text-2xs font-normal uppercase tracking-[0.1em] text-ink-400">
                    {entry.unit}
                  </span>
                ) : null}
              </dt>
              <dd className="mt-1.5 text-xs leading-relaxed text-ink-500">{entry.definition}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export function IsotopeReferencePage() {
  const [category, setCategory] = useState<'alle' | 'diagnostisch' | 'therapeutisch' | 'beide'>(
    'alle'
  );
  const [query, setQuery] = useState('');

  useSeo({
    title: 'Isotopenreferentie',
    description:
      'Referentietabel met radionucliden: halveringstijd, emissie, energie, productie en klinisch gebruik.',
    path: '/kennisbank/isotopen',
  });

  return (
    <>
      <PageHeader
        eyebrow="Kennisbank"
        title="Isotopen"
        accent="referentie"
        breadcrumbs={[{ label: 'Kennisbank', to: '/kennisbank' }, { label: 'Isotopen' }]}
        description="De nucliden die de nucleaire geneeskunde draaiende houden — van de 99mTc-generator tot alfastralende 223Ra."
        meta={
          <>
            <span className="chip-jade">{RADIONUCLIDES.length} nucliden</span>
            <span className="chip">fysische halveringstijd</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <IsotopeTable
          category={category}
          setCategory={setCategory}
          query={query}
          setQuery={setQuery}
          controls
        />
      </div>
    </>
  );
}

function IsotopeTable({
  category,
  setCategory,
  query,
  setQuery,
  controls,
}: {
  category?: 'alle' | 'diagnostisch' | 'therapeutisch' | 'beide';
  setCategory?: (v: 'alle' | 'diagnostisch' | 'therapeutisch' | 'beide') => void;
  query?: string;
  setQuery?: (v: string) => void;
  controls?: boolean;
}) {
  const filtered = useMemo(() => {
    const q = (query ?? '').trim().toLowerCase();
    return RADIONUCLIDES.filter((r) => {
      const inCat = !category || category === 'alle' || r.category === category;
      const inQuery =
        !q ||
        [r.name, r.symbol, r.clinicalUse, r.production, r.emission]
          .join(' ')
          .toLowerCase()
          .includes(q);
      return inCat && inQuery;
    });
  }, [category, query]);

  return (
    <section className={cn(controls ? '' : 'mt-16')} aria-labelledby="isotope-table">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2
          id="isotope-table"
          className="text-xl font-display font-extrabold text-ink-950 tracking-tight"
        >
          Radionucliden
        </h2>
        {controls && setCategory && (
          <Tabs
            size="sm"
            items={[
              { id: 'alle' as const, label: 'Alle', count: RADIONUCLIDES.length },
              { id: 'diagnostisch' as const, label: 'Diagnostisch' },
              { id: 'therapeutisch' as const, label: 'Therapeutisch' },
              { id: 'beide' as const, label: 'Beide' },
            ]}
            value={category ?? 'alle'}
            onChange={setCategory}
          />
        )}
      </div>

      {controls && setQuery && (
        <div className="relative mb-4 max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-350"
          />
          <label htmlFor="iso-search" className="sr-only">
            Zoek een nuclide
          </label>
          <input
            id="iso-search"
            value={query ?? ''}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Zoek op nuclide of toepassing…"
            className="field pl-9"
          />
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Atom size={22} />}
          title="Geen nucliden gevonden"
          description="Pas de zoekopdracht of het filter aan."
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-plate">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left">
              <caption className="sr-only">
                Radionucliden met halveringstijd, emissie, energie, productie en klinisch gebruik
              </caption>
              <thead className="border-b border-ink-100 bg-global-wash/60">
                <tr className="label-micro-sm text-ink-400">
                  <th scope="col" className="px-5 py-3">
                    Nuclide
                  </th>
                  <th scope="col" className="px-4 py-3">
                    T½
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Emissie
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Productie
                  </th>
                  <th scope="col" className="px-5 py-3">
                    Klinisch gebruik
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    id={r.id}
                    className="align-top transition-colors hover:bg-global-wash/40"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-global-wash font-mono text-3xs font-semibold text-ink-600">
                          {r.symbol}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-ink-900">{r.name}</p>
                          <span
                            className={cn(
                              'mt-0.5 inline-block rounded px-1.5 py-0.5 font-display text-3xs font-extrabold uppercase tracking-[0.14em]',
                              r.category === 'therapeutisch'
                                ? 'bg-ember-50 text-ember-700'
                                : r.category === 'beide'
                                  ? 'bg-cobalt-50 text-cobalt-700'
                                  : 'bg-jade-50 text-jade-700'
                            )}
                          >
                            {r.category}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-mono text-2xs text-ink-700">
                      {r.halfLifeLabel}
                      {r.halfLifeSeconds > 60 && (
                        <span className="mt-0.5 block text-3xs text-ink-350">
                          ≈ {formatDuration(r.halfLifeSeconds)}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <span className="text-xs font-medium text-ink-800">{r.emission}</span>
                      <span className="mt-0.5 block text-2xs text-ink-400">{r.energy}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-xs text-ink-600">
                      {r.production}
                    </td>
                    <td className="px-5 py-4 text-xs leading-relaxed text-ink-600">
                      {r.clinicalUse}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
