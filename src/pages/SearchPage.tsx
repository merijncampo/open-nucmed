import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState } from '../components/ui/Feedback';
import { searchAll, SEARCH_SUGGESTIONS } from '../lib/search';
import { useSeo } from '../lib/seo';
import { useDebounced } from '../lib/hooks';
import { cn } from '../lib/utils';
import { SITE } from '../content/site';

const KIND_STYLES: Record<string, string> = {
  onderzoek: 'bg-jade-50 text-jade-700 border-jade-200',
  therapie: 'bg-ember-50 text-ember-700 border-ember-200',
  faq: 'bg-cobalt-50 text-cobalt-700 border-cobalt-200',
  locatie: 'bg-sand-100 text-sand-700 border-sand-300',
  begrip: 'bg-jade-50 text-jade-800 border-jade-200',
  academie: 'bg-ink-100 text-ink-700 border-ink-200',
  pagina: 'bg-global-wash text-ink-600 border-ink-200',
};

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [query, setQuery] = useState(initial);
  const debounced = useDebounced(query, 200);

  useEffect(() => {
    setQuery(params.get('q') ?? '');
  }, [params]);

  useEffect(() => {
    const next = new URLSearchParams(params);
    if (debounced) next.set('q', debounced);
    else next.delete('q');
    if (next.toString() !== params.toString()) setParams(next, { replace: true });
  }, [debounced, params, setParams]);

  useSeo({
    title: debounced ? `Zoeken: ${debounced}` : 'Zoeken',
    description: 'Doorzoek onderzoeken, therapieën, veelgestelde vragen, locaties en lesmateriaal.',
    path: '/zoeken',
    noindex: true,
  });

  const results = useMemo(() => searchAll(debounced, 40), [debounced]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof results>();
    results.forEach((r) => {
      const list = map.get(r.kind) ?? [];
      list.push(r);
      map.set(r.kind, list);
    });
    return Array.from(map.entries());
  }, [results]);

  return (
    <>
      <PageHeader
        eyebrow="Zoeken"
        title="Doorzoek"
        accent={SITE.name}
        breadcrumbs={[{ label: 'Zoeken' }]}
        description="Onderzoeken, therapieën, vragen, locaties en lesmateriaal — in één zoekveld."
      />

      <div className="wrap py-10 sm:py-14">
        <div className="mx-auto max-w-3xl">
          <div className="relative">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-350"
              aria-hidden="true"
            />
            <label htmlFor="site-search" className="sr-only">
              Zoek in de hele site
            </label>
            <input
              id="site-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              placeholder="Bijv. botscan, PSMA, nuchter, leefregels…"
              className="field py-4 pl-11 pr-10 text-base"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                aria-label="Zoekopdracht wissen"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink-350 hover:bg-ink-50 hover:text-ink-800"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {!debounced && (
            <div className="mt-6">
              <p className="mb-2 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                Veelgezocht
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SEARCH_SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setQuery(s)}
                    className="rounded-full border border-ink-150 bg-white px-3 py-1.5 text-xs text-ink-600 transition-colors hover:border-ink-300 hover:text-ink-950"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div aria-live="polite" className="mt-8">
            {debounced.length >= 2 && (
              <p className="mb-4 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                {results.length} {results.length === 1 ? 'resultaat' : 'resultaten'} voor “
                {debounced}”
              </p>
            )}

            {debounced.length >= 2 && results.length === 0 && (
              <EmptyState
                title="Geen resultaten"
                description={`We konden niets vinden voor “${debounced}”. Probeer een kortere term of blader door de onderzoeken.`}
                action={
                  <Link to="/onderzoeken" className="btn-outline">
                    Alle onderzoeken bekijken
                  </Link>
                }
              />
            )}

            <div className="space-y-8">
              {grouped.map(([kind, items]) => (
                <section key={kind}>
                  <h2 className="mb-3 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                    {kind === 'onderzoek'
                      ? 'Onderzoeken'
                      : kind === 'therapie'
                        ? 'Therapieën'
                        : kind === 'faq'
                          ? 'Veelgestelde vragen'
                          : kind === 'locatie'
                            ? 'Locaties'
                            : kind === 'begrip'
                              ? 'Begrip'
                              : kind === 'academie'
                                ? 'Academie'
                                : 'Pagina’s'}
                  </h2>
                  <ul className="space-y-2">
                    {items.map((r) => (
                      <li key={r.id}>
                        <Link
                          to={r.href}
                          className="group flex items-start gap-4 rounded-2xl border border-ink-100 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-soft"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={cn(
                                  'rounded border px-1.5 py-0.5 font-mono text-3xs uppercase tracking-[0.1em]',
                                  KIND_STYLES[r.kind]
                                )}
                              >
                                {r.section}
                              </span>
                              <h3 className="text-base font-semibold text-ink-900 group-hover:text-jade-800">
                                {r.title}
                              </h3>
                            </div>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-500">
                              {r.description}
                            </p>
                          </div>
                          <ArrowRight
                            size={15}
                            className="mt-1 shrink-0 text-ink-250 transition-all group-hover:translate-x-0.5 group-hover:text-ink-600"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
