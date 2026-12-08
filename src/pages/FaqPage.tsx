import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, LifeBuoy, Search } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { EmailDialog } from '../components/shared/EmailDialog';
import { EmptyState } from '../components/ui/Feedback';
import { Tabs } from '../components/ui/Overlay';
import { FAQS } from '../content/library';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

const TOPICS = [
  { id: 'alle', label: 'Alle' },
  { id: 'algemeen', label: 'Algemeen' },
  { id: 'voorbereiding', label: 'Voorbereiding' },
  { id: 'veiligheid', label: 'Veiligheid' },
  { id: 'na-het-onderzoek', label: 'Na het onderzoek' },
  { id: 'zwangerschap', label: 'Zwangerschap' },
  { id: 'kinderen', label: 'Kinderen' },
] as const;

export function FaqPage() {
  const [topic, setTopic] = useState<(typeof TOPICS)[number]['id']>('alle');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string[]>([FAQS[0].id]);
  const [emailOpen, setEmailOpen] = useState(false);

  useSeo({
    title: 'Veelgestelde vragen',
    description:
      'Antwoorden op de meest gestelde vragen over nucleair geneeskundige onderzoeken, straling, zwangerschap, voorbereiding en nazorg.',
    path: '/faq',
    // The node search engines read for a question list. The trail comes from the
    // breadcrumb the page renders (see `src/lib/trail.ts`).
    schema: { faqs: FAQS },
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQS.filter((f) => {
      const inTopic = topic === 'alle' || f.topic === topic;
      const inQuery = !q || `${f.question} ${f.answer}`.toLowerCase().includes(q);
      return inTopic && inQuery;
    });
  }, [topic, query]);

  const toggle = (id: string) =>
    setOpen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <>
      <PageHeader
        eyebrow="Hulp"
        title="Veelgestelde"
        accent="vragen"
        breadcrumbs={[{ label: 'Veelgestelde vragen' }]}
        description="De vragen die patiënten het vaakst stellen aan de afdeling nucleaire geneeskunde — in begrijpelijke taal beantwoord."
        meta={
          <>
            <span className="chip-jade">{FAQS.length} vragen</span>
            <span className="chip">per onderwerp</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_18rem] lg:items-start">
          <div>
            <div className="relative mb-5">
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-350"
                aria-hidden="true"
              />
              <label htmlFor="faq-search" className="sr-only">
                Zoek in vragen
              </label>
              <input
                id="faq-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Zoek in veelgestelde vragen…"
                className="field pl-10"
              />
            </div>

            <Tabs
              items={TOPICS.map((t) => ({ id: t.id, label: t.label }))}
              value={topic}
              onChange={setTopic}
            />

            {filtered.length === 0 ? (
              <EmptyState
                className="mt-8"
                title="Geen vragen gevonden"
                description={`Niets gevonden voor “${query}”. Probeer een andere term of stel uw vraag via de contactpagina.`}
              />
            ) : (
              <ul className="mt-6 space-y-2">
                {filtered.map((faq) => {
                  const isOpen = open.includes(faq.id);
                  return (
                    <li
                      key={faq.id}
                      id={faq.id}
                      className={cn(
                        'overflow-hidden rounded-2xl border bg-white transition-all duration-200',
                        isOpen ? 'border-ink-200 shadow-soft' : 'border-ink-100'
                      )}
                    >
                      <h2>
                        <button
                          onClick={() => toggle(faq.id)}
                          aria-expanded={isOpen}
                          aria-controls={`answer-${faq.id}`}
                          className="flex w-full items-center gap-3 px-5 py-4 text-left"
                        >
                          <span className="min-w-0 flex-1 text-base font-medium text-ink-900">
                            {faq.question}
                          </span>
                          <ChevronDown
                            size={17}
                            className={cn(
                              'shrink-0 text-ink-350 transition-transform duration-300',
                              isOpen && 'rotate-180'
                            )}
                          />
                        </button>
                      </h2>
                      <div
                        id={`answer-${faq.id}`}
                        hidden={!isOpen}
                        className="border-t border-ink-100 px-5 py-4"
                      >
                        <p className="text-sm leading-relaxed text-ink-600">{faq.answer}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-jade-200 bg-jade-50/60 p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-jade-700">
                <LifeBuoy size={18} />
              </span>
              <h2 className="mt-3 text-base font-semibold text-jade-900">
                Staat uw vraag er niet bij?
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-jade-900/70">
                Bel bij medische vragen altijd uw eigen afdeling of behandelend arts. Voor vragen
                over deze website kunt u ons bereiken.
              </p>
              <button
                onClick={() => setEmailOpen(true)}
                className="btn-primary btn-sm mt-4 bg-jade-700 hover:bg-jade-800"
              >
                Contact opnemen <ArrowRight size={13} />
              </button>
            </div>

            <div className="rounded-3xl border border-ink-100 bg-white p-5">
              <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                Direct naar
              </h2>
              <ul className="mt-3 space-y-1">
                {[
                  { to: '/voorbereiding', label: 'Voorbereiding per onderzoek' },
                  { to: '/veiligheid', label: 'Stralingsveiligheid' },
                  { to: '/onderzoeken', label: 'Onderzoeken van A–Z' },
                  { to: '/praktisch', label: 'Praktische informatie' },
                ].map((l) => (
                  <li key={l.to}>
                    <Link
                      to={l.to}
                      className="flex items-center justify-between rounded-lg px-2 py-2 text-xs text-ink-600 transition-colors hover:bg-global-wash hover:text-ink-950"
                    >
                      {l.label} <ArrowRight size={12} className="text-ink-300" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <EmailDialog
        open={emailOpen}
        onClose={() => setEmailOpen(false)}
        subject="Vraag over patiëntinformatie"
        intro="Voor vragen over deze website of een inhoudelijke correctie. Voor medische vragen verwijzen we u naar uw eigen afdeling."
      />
    </>
  );
}
