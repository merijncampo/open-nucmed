import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Filter, Search, X } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Reveal } from '../components/shared/Reveal';
import { EmptyState } from '../components/ui/Feedback';
import { Tabs } from '../components/ui/Overlay';
import { Scintigram } from '../components/visual/Scintigram';
import { CATEGORY_META, PROCEDURES } from '../content/procedures';
import type { ProcedureCategory } from '../lib/types';
import { mSv } from '../lib/format';
import { cn } from '../lib/utils';
import { useSeo } from '../lib/seo';

type Filter = 'alle' | ProcedureCategory;

export function ProceduresPage() {
  const [filter, setFilter] = useState<Filter>('alle');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'az' | 'dose'>('az');

  useSeo({
    title: 'Onderzoeken van A–Z',
    description:
      'Alle nucleair geneeskundige onderzoeken: botscan, PET/CT, SPECT/CT, myocardperfusie en meer. Met tracer, tijdsduur, stralingsdosis en voorbereiding.',
    path: '/onderzoeken',
  });

  const categories = useMemo(() => {
    const counts = PROCEDURES.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] ?? 0) + 1;
      return acc;
    }, {});
    return [
      { id: 'alle' as Filter, label: 'Alle', count: PROCEDURES.length },
      ...(Object.keys(CATEGORY_META) as ProcedureCategory[])
        .filter((c) => counts[c])
        .map((c) => ({ id: c as Filter, label: CATEGORY_META[c].label, count: counts[c] })),
    ];
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROCEDURES.filter((p) => {
      const matchFilter = filter === 'alle' || p.category === filter;
      const matchQuery =
        !q ||
        [p.title, p.subtitle, p.tracer, p.radionuclide, ...p.indications, p.purpose]
          .join(' ')
          .toLowerCase()
          .includes(q);
      return matchFilter && matchQuery;
    }).sort((a, b) =>
      sort === 'az' ? a.title.localeCompare(b.title, 'nl') : a.dose.mSv - b.dose.mSv
    );
  }, [filter, query, sort]);

  return (
    <>
      <PageHeader
        eyebrow="Patiëntinformatie"
        title="Onderzoeken"
        accent="van A–Z"
        breadcrumbs={[{ label: 'Onderzoeken' }]}
        description="Elk onderzoek uitgelegd in gewone taal: waarom het gebeurt, welke tracer gebruikt wordt, hoe lang het duurt en wat u zelf kunt voorbereiden."
        meta={
          <>
            <span className="chip-jade">{PROCEDURES.length} onderzoeken</span>
            <span className="chip">18 categorieën</span>
            <span className="chip">indicatieve doses</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-350"
              aria-hidden="true"
            />
            <label htmlFor="procedure-search" className="sr-only">
              Zoek in onderzoeken
            </label>
            <input
              id="procedure-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Zoek op naam, tracer of indicatie…"
              className="field pl-10 pr-9"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Zoekopdracht wissen"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-350 hover:bg-ink-50 hover:text-ink-700"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort" className="text-xs font-medium text-ink-400">
              Sorteer
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as 'az' | 'dose')}
              className="rounded-full border border-ink-150 bg-white py-1.5 pl-3 pr-8 text-xs text-ink-700 focus:border-jade-500 focus:outline-none"
            >
              <option value="az">Alfabetisch</option>
              <option value="dose">Laagste dosis eerst</option>
            </select>
          </div>
        </div>

        <div className="mb-8 flex items-start gap-2">
          <Filter size={15} className="mt-2 shrink-0 text-ink-350" aria-hidden="true" />
          <Tabs items={categories} value={filter} onChange={setFilter} />
        </div>

        <p className="mb-6 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
          {results.length} {results.length === 1 ? 'resultaat' : 'resultaten'}
          {filter !== 'alle' && ` · ${CATEGORY_META[filter].label}`}
        </p>

        {results.length === 0 ? (
          <EmptyState
            title="Geen onderzoeken gevonden"
            description={`Niets gevonden voor “${query}”. Probeer een bredere zoekterm of bekijk alle onderzoeken.`}
            action={
              <button
                onClick={() => {
                  setQuery('');
                  setFilter('alle');
                }}
                className="btn-outline"
              >
                Filters wissen
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((proc, i) => (
              <Reveal key={proc.slug} delay={Math.min(i * 40, 320)}>
                <Link
                  to={`/onderzoeken/${proc.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft transition-all duration-300 ease-swift hover:-translate-y-1 hover:border-ink-200 hover:shadow-lift"
                >
                  <div className="relative h-32 overflow-hidden bg-ink-950">
                    <Scintigram
                      image={{
                        pattern:
                          proc.category === 'cardio'
                            ? 'cardiac'
                            : proc.category === 'long'
                              ? 'thorax'
                              : proc.category === 'neuro'
                                ? 'brain'
                                : 'wholebody',
                        hotspots: [
                          { x: 0.5, y: 0.45, r: 0.17, intensity: 0.85 },
                          { x: 0.4, y: 0.62, r: 0.08, intensity: 0.6 },
                        ],
                      }}
                      tracer={proc.tracer}
                      label=""
                      className="opacity-75 transition-transform duration-700 ease-swift group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                    <div className="absolute inset-x-4 bottom-2.5 flex items-center justify-between">
                      <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-3xs uppercase tracking-[0.1em] text-white/80 backdrop-blur-sm">
                        {proc.modality}
                      </span>
                      <span className="font-mono text-3xs uppercase tracking-[0.1em] text-white/70">
                        {mSv(proc.dose.mSv)} mSv
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">
                      {CATEGORY_META[proc.category].label}
                    </span>
                    <h2 className="mt-1.5 text-[1.0625rem] font-semibold tracking-tight text-ink-950">
                      {proc.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-ink-400">{proc.subtitle}</p>
                    <p className="mt-3 line-clamp-2 flex-1 text-xs leading-relaxed text-ink-500">
                      {proc.purpose}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3">
                      <span className="flex items-center gap-1 text-xs text-ink-400">
                        <Clock size={11} /> {proc.duration}
                      </span>
                      <ArrowRight
                        size={14}
                        className="text-ink-300 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-jade-700"
                      />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}

        <div className={cn('mt-12 rounded-3xl border border-sand-200 bg-sand-50/60 p-6 sm:p-8')}>
          <h2 className="text-base font-semibold text-ink-900">
            Protocol verschilt per ziekenhuis
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">
            Wachttijden, activiteiten en voorbereiding verschillen per afdeling en leverancier. De
            uitleg hier is algemeen en educatief. Volg altijd de brief en instructies van uw eigen
            nucleair geneeskundige afdeling.
          </p>
        </div>
      </div>
    </>
  );
}
