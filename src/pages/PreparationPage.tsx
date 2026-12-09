import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  ClipboardCheck,
  Clock,
  Droplets,
  Info,
  Printer,
  RotateCcw,
  Search,
  Shirt,
  Syringe,
  Utensils,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { PROCEDURES } from '../content/procedures';
import { usePersistentState } from '../lib/hooks';
import { STORAGE_KEYS } from '../lib/progress';
import { PALETTE } from '../lib/palette';
import { pushNotice } from '../lib/notices';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

/** Derived preparation checklist per procedure — deterministic, no side effects. */
function buildChecklist(slug: string) {
  const proc = PROCEDURES.find((p) => p.slug === slug);
  if (!proc) return [];

  const fasting = /nuchter/i.test(proc.preparation.join(' '));
  const list = [
    {
      id: 'appointment',
      label: 'Afspraak en locatie gecontroleerd',
      detail: 'Weet u waar u moet zijn en hoe laat? Neem uw afspraakbrief mee.',
      icon: ClipboardCheck,
    },
    {
      id: 'fasting',
      label: fasting ? 'Nuchter vanaf de aangegeven tijd' : 'Normaal eten en drinken',
      detail: fasting
        ? 'Alleen water. Geen koffie, thee met melk, snoep of kauwgom.'
        : 'U hoeft niet nuchter te zijn, tenzij uw afdeling anders aangeeft.',
      icon: Utensils,
    },
    {
      id: 'hydration',
      label: 'Goed drinken na de injectie',
      detail: 'Ongeveer 1–1,5 liter water en frequent plassen versnelt de uitscheiding.',
      icon: Droplets,
    },
    {
      id: 'medication',
      label: 'Medicatie doorgenomen met de afdeling',
      detail: 'Stop nooit zelf met medicijnen. Overleg altijd met de voorschrijver.',
      icon: Syringe,
    },
    {
      id: 'clothing',
      label: 'Comfortabele kleding zonder metaal',
      detail: 'Ritsen en knopen kunnen het beeld verstoren. Een vest dat uit kan is handig.',
      icon: Shirt,
    },
    {
      id: 'pregnancy',
      label: 'Zwangerschap of borstvoeding gemeld',
      detail: 'Dit verandert soms de keuze van tracer of de timing van het onderzoek.',
      icon: Info,
    },
  ];

  return list;
}

export function PreparationPage() {
  const [slug, setSlug] = useState<string>(PROCEDURES[0].slug);
  const [checked, setChecked] = usePersistentState<Record<string, boolean>>(
    STORAGE_KEYS.preparation,
    {}
  );
  const [query, setQuery] = useState('');

  useSeo({
    title: 'Voorbereiding op uw onderzoek',
    description:
      'Interactieve checklist per nucleair geneeskundig onderzoek: nuchter, medicatie, kleding en wat u mee moet nemen.',
    path: '/voorbereiding',
  });

  const procedure = PROCEDURES.find((p) => p.slug === slug)!;
  const checklist = useMemo(() => buildChecklist(slug), [slug]);
  const done = checklist.filter((item) => checked[`${slug}:${item.id}`]).length;
  const pct = Math.round((done / checklist.length) * 100);

  const filtered = PROCEDURES.filter((p) =>
    query.trim() ? p.title.toLowerCase().includes(query.trim().toLowerCase()) : true
  );

  return (
    <>
      <PageHeader
        eyebrow="Patiëntinformatie"
        title="Bereid uw"
        accent="onderzoek voor"
        breadcrumbs={[{ label: 'Voorbereiding' }]}
        description="Kies uw onderzoek en doorloop de checklist. Uw vinkjes blijven op dit apparaat bewaard, zodat u later verder kunt."
        meta={
          <>
            <span className="chip-jade">
              <Clock size={11} /> 2 minuten
            </span>
            <span className="chip">checklist per onderzoek</span>
            <span className="chip">printbaar</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[19rem_1fr] lg:items-start">
          {/* Procedure picker */}
          <div className="lg:sticky lg:top-24">
            <div className="rounded-3xl border border-ink-100 bg-white p-4 shadow-soft">
              <label htmlFor="proc-picker" className="field-label">
                Kies uw onderzoek
              </label>
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-350"
                  aria-hidden="true"
                />
                <input
                  id="proc-picker"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Zoek onderzoek…"
                  className="field mb-2 pl-9"
                />
              </div>
              <div className="max-h-[22rem] space-y-1 overflow-y-auto pr-1">
                {filtered.length === 0 && (
                  <p className="px-2 py-4 text-center text-xs text-ink-400">
                    Geen onderzoek gevonden.
                  </p>
                )}
                {filtered.map((p) => (
                  <button
                    key={p.slug}
                    onClick={() => setSlug(p.slug)}
                    aria-current={p.slug === slug}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors',
                      p.slug === slug
                        ? 'bg-ink-900 font-semibold text-white'
                        : 'text-ink-600 hover:bg-global-wash'
                    )}
                  >
                    <span className="truncate">{p.title}</span>
                    <ArrowRight
                      size={12}
                      className={p.slug === slug ? 'opacity-60' : 'text-ink-300'}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div>
            <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft">
              <div className="border-b border-ink-100 bg-global-wash/50 px-6 py-5 sm:px-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                      Checklist
                    </p>
                    <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink-950">
                      {procedure.title}
                    </h2>
                    <p className="mt-1 text-xs text-ink-500">
                      {procedure.tracer} · {procedure.duration} · wachttijd {procedure.uptake}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <p className="font-display text-2xl leading-none text-ink-950">{pct}%</p>
                      <p className="font-mono text-3xs uppercase tracking-[0.1em] text-ink-400">
                        {done}/{checklist.length} klaar
                      </p>
                    </div>
                    <div className="relative h-12 w-12">
                      <svg viewBox="0 0 36 36" className="h-12 w-12 -rotate-90">
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke={PALETTE.ink[100]}
                          strokeWidth="3"
                        />
                        <circle
                          cx="18"
                          cy="18"
                          r="15.5"
                          fill="none"
                          stroke={PALETTE.jade[500]}
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeDasharray={`${(pct / 100) * 97.4} 97.4`}
                          className="transition-[stroke-dasharray] duration-500 ease-swift"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-jade-400 to-jade-600 transition-[width] duration-500 ease-swift"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p aria-live="polite" className="sr-only">
                  {done} van {checklist.length} stappen afgerond
                </p>
              </div>

              <ul className="divide-y divide-ink-100">
                {checklist.map((item) => {
                  const key = `${slug}:${item.id}`;
                  const isChecked = Boolean(checked[key]);
                  const Icon = item.icon;
                  return (
                    <li key={item.id}>
                      <label className="group/label flex cursor-pointer items-start gap-4 px-6 py-4 transition-colors hover:bg-global-wash/40 sm:px-8">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            const nextChecked = !checked[key];
                            setChecked((prev) => ({ ...prev, [key]: nextChecked }));
                            if (nextChecked && done + 1 === checklist.length) {
                              pushNotice('Checklist compleet — u bent klaar voor uw afspraak.');
                            }
                          }}
                          className="peer sr-only"
                        />
                        <span
                          className={cn(
                            'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors',
                            'peer-focus-visible:ring-2 peer-focus-visible:ring-jade-600 peer-focus-visible:ring-offset-2',
                            isChecked
                              ? 'border-jade-600 bg-jade-600 text-white'
                              : 'border-ink-250 bg-white text-transparent group-hover/label:border-ink-300'
                          )}
                          aria-hidden="true"
                        >
                          <Check size={14} strokeWidth={3} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span
                            className={cn(
                              'flex items-center gap-2 text-base font-medium transition-colors',
                              isChecked ? 'text-ink-400 line-through' : 'text-ink-900'
                            )}
                          >
                            <Icon size={14} className="text-ink-300" aria-hidden="true" />
                            {item.label}
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-ink-500">
                            {item.detail}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink-100 bg-global-wash/40 px-6 py-4 sm:px-8">
                <button
                  onClick={() => {
                    const next = { ...checked };
                    checklist.forEach((item) => delete next[`${slug}:${item.id}`]);
                    setChecked(next);
                    pushNotice('Checklist geleegd.', 'info');
                  }}
                  className="btn-ghost btn-sm"
                >
                  <RotateCcw size={13} /> Reset checklist
                </button>
                <div className="flex gap-2">
                  <button onClick={() => window.print()} className="btn-outline btn-sm no-print">
                    <Printer size={13} /> Printen
                  </button>
                  <ButtonLink
                    to={`/onderzoeken/${procedure.slug}`}
                    variant="primary"
                    size="sm"
                    iconRight={<ArrowRight size={13} />}
                  >
                    Volledige uitleg
                  </ButtonLink>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink-100 bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <Utensils size={15} className="text-jade-600" /> Nuchter of niet?
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  {/nuchter/i.test(procedure.preparation.join(' '))
                    ? 'Voor dit onderzoek wordt meestal gevraagd om nuchter te komen. Water drinken mag en is juist aan te raden.'
                    : 'Voor dit onderzoek hoeft u in principe niet nuchter te zijn. Een zware maaltijd vlak vooraf is niet handig.'}
                </p>
              </div>
              <div className="rounded-2xl border border-ink-100 bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <Droplets size={15} className="text-cobalt-600" /> Drinken en plassen
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-600">
                  Veel drinken en frequent plassen verlaagt de stralingsdosis in blaas en nieren. Ga
                  vóór de scan altijd even naar het toilet.
                </p>
              </div>
            </div>

            <Alert tone="info" title="Deze checklist is algemeen" className="mt-6">
              Uw afdeling kan extra instructies hebben, bijvoorbeeld over stoppen met medicatie of
              een speciaal dieet. De brief van uw ziekenhuis gaat altijd voor.
            </Alert>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/veiligheid" className="btn-outline">
                Stralingsveiligheid thuis
              </Link>
              <Link to="/praktisch" className="btn-ghost">
                Praktische informatie
              </Link>
              <Link to="/faq" className="btn-ghost">
                Veelgestelde vragen
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
