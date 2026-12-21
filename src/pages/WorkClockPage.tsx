import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock3 } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { countdown, workClock, WORK_END, WORK_START } from '../lib/work-clock';
import { useSeo } from '../lib/seo';

export function WorkClockPage() {
  const [now, setNow] = useState<Date | null>(null);
  const [mode, setMode] = useState<'werk' | 'bier'>('werk');
  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  useSeo({
    title: 'Is het al tijd om te werken?',
    description: 'Een speelse klok voor een voorbeeldwerkdag in de nucleaire geneeskunde.',
    path: '/is-het-al-tijd',
    schema: { kind: 'webpage' },
  });
  const clock = now ? workClock(now) : null;
  const yes = clock && (mode === 'werk' ? clock.working : clock.beer);
  return (
    <>
      <PageHeader
        eyebrow="Even iets anders"
        title="Is het al tijd"
        accent="om te werken?"
        description="Een speelse klok voor nucleaire geneeskunde: werken, weekend of tijd voor een drankje?"
        breadcrumbs={[{ label: 'Academie', to: '/academie' }, { label: 'Is het al tijd?' }]}
        aside={
          <p className="rounded-2xl border border-ink-100 bg-white p-5 text-sm leading-relaxed text-ink-700 shadow-plate">
            Deze voorbeeldklok gebruikt de tijd van uw apparaat en een vaste werkdag van maandag tot
            en met vrijdag, 07:30–17:00. Uw eigen rooster kan anders zijn.
          </p>
        }
      />
      <div className="wrap py-12 sm:py-16">
        <section
          aria-labelledby="vraag"
          className="mx-auto max-w-2xl rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-10"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Kies de vraag" className="flex flex-wrap gap-2">
              <button
                type="button"
                className={mode === 'werk' ? 'btn-jade' : 'btn-outline'}
                aria-pressed={mode === 'werk'}
                onClick={() => setMode('werk')}
              >
                Werken?
              </button>
              <button
                type="button"
                className={mode === 'bier' ? 'btn-jade' : 'btn-outline'}
                aria-pressed={mode === 'bier'}
                onClick={() => setMode('bier')}
              >
                Bier?
              </button>
            </div>
            <p className="flex items-center gap-2 text-sm text-ink-600">
              <Clock3 size={16} aria-hidden="true" />
              {now ? now.toLocaleTimeString('nl-NL') : 'Klok laden…'}
            </p>
          </div>
          <h2 id="vraag" className="mt-8 font-display text-xl font-bold text-ink-950">
            {mode === 'werk' ? 'Is het al tijd om te werken?' : 'Is het al tijd voor bier?'}
          </h2>
          <p className="mt-3 font-display text-5xl font-extrabold tracking-tight text-ink-950 sm:text-6xl">
            {clock ? (yes ? 'JA' : 'NEE') : '…'}
          </p>
          {clock && now && (
            <>
              <p className="mt-4 text-sm leading-relaxed text-ink-700">
                {mode === 'werk'
                  ? clock.working
                    ? 'Volgens de voorbeeldklok is de werkdag bezig.'
                    : clock.weekend
                      ? 'Het is weekend volgens de voorbeeldklok.'
                      : 'De voorbeeldwerkdag is nog niet begonnen of al voorbij.'
                  : clock.beer
                    ? 'Volgens de voorbeeldklok is de werkdag voorbij of is het weekend.'
                    : 'Volgens de voorbeeldklok is het nog geen tijd.'}
              </p>
              {clock.working && (
                <div className="mt-5">
                  <label htmlFor="work-progress" className="text-sm text-ink-600">
                    Voortgang voorbeeldwerkdag
                  </label>
                  <progress
                    id="work-progress"
                    className="mt-2 block w-full"
                    value={clock.minutes - WORK_START}
                    max={WORK_END - WORK_START}
                  />
                </div>
              )}
              {mode === 'werk' && (
                <p className="mt-3 text-sm text-ink-600">
                  Nog {countdown(now, clock.next)} tot{' '}
                  {clock.working
                    ? 'het einde van de voorbeeldwerkdag'
                    : 'de volgende voorbeeldwerkdag'}
                  .
                </p>
              )}
            </>
          )}
          <p className="mt-8 border-t border-ink-100 pt-5 text-xs leading-relaxed text-ink-600">
            Voor de grap: dit is geen dienstrooster of advies over alcohol. Feestdagen, diensten en
            persoonlijke afspraken zijn niet meegerekend.
          </p>
          <Link to="/academie" className="link-arrow mt-5 inline-flex">
            Terug naar de academie
          </Link>
        </section>
      </div>
    </>
  );
}
