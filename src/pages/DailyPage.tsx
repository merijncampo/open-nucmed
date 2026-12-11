import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronRight, Copy, Flame, Share2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../components/shared/PageHeader';
import { ButtonLink } from '../components/ui/Button';
import { QUIZ_QUESTIONS } from '../content/academy';
import { usePersistentState } from '../lib/hooks';
import {
  dailyDate,
  dailyOptions,
  dailyQuestion,
  recordAnswer,
  shareText,
  streakAlive,
  EMPTY_STREAK,
  type DailyStreak,
} from '../lib/daily';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

/**
 * One question per day, the same for everyone.
 *
 * A practice quiz is deliberately random per visitor; this is the opposite, because
 * the point is comparing answers with a colleague. The logic lives in
 * `src/lib/daily.ts` and is tested there — this file is the rendering: the answer
 * is hidden until chosen, the explanation appears afterwards, and the share text
 * carries squares rather than words so it does not spoil the puzzle for the person
 * who receives the link.
 */
export function DailyPage() {
  useSeo({
    title: 'Dagvraag',
    description:
      'Elke dag één vraag over nucleaire geneeskunde, dezelfde voor iedereen. Antwoord, lees de uitleg en deel uw score zonder het antwoord te verklappen.',
    path: '/dagvraag',
  });

  // The prerendered HTML is built once and served for weeks, so the date baked
  // into it is the *build* date. Rendering that as "today" would show a stale
  // question after midnight UTC — and a hydration mismatch the moment the client
  // computed the real one. So the server render is the build date (stable, and
  // what a crawler or a no-JS visitor sees), and an effect moves it to the
  // visitor's actual date once, after hydration.
  const buildDate = useMemo(() => dailyDate(new Date()), []);
  const [today, setToday] = useState(buildDate);
  useEffect(() => setToday(dailyDate(new Date())), []);

  const question = useMemo(() => dailyQuestion(QUIZ_QUESTIONS, today), [today]);
  const options = useMemo(() => dailyOptions(question), [question]);
  const correct = options.indexOf(question.options[question.answer]);
  const stale = today !== buildDate;

  const [picked, setPicked] = usePersistentState<number | null>(`onm-dagvraag-${today}`, null);
  const [streak, setStreak] = usePersistentState<DailyStreak>('onm-dagvraag-reeks', EMPTY_STREAK);
  const [copied, setCopied] = useState(false);

  const answered = picked !== null;
  const chosen = answered && picked === correct;

  const answer = (index: number) => {
    if (answered) return;
    setPicked(index);
    setStreak(recordAnswer(streak, today));
  };

  const copy = async () => {
    const text = shareText({ isoDate: today, question, options, picked });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard access can be refused (insecure context, older browser). The
      // text is visible below, so the reader can still copy it by hand.
      setCopied(false);
    }
  };

  const share = shareText({ isoDate: today, question, options, picked });
  const alive = streakAlive(streak, today);

  return (
    <>
      <PageHeader
        eyebrow="Academie"
        title="De dagvraag"
        accent="van vandaag"
        breadcrumbs={[{ label: 'Academie', to: '/academie' }, { label: 'Dagvraag' }]}
        description="Eén vraag per dag, dezelfde voor iedereen. Geen account, geen ranglijst — alleen uzelf, de uitleg en een streak die u zelf bijhoudt."
        meta={
          <>
            <span className="chip-jade">{today}</span>
            <span className="chip">dezelfde vraag voor iedereen</span>
            {streak.current > 0 && alive && (
              <span className="chip">
                <Flame size={11} /> {streak.current} op rij
              </span>
            )}
          </>
        }
      />

      <div className="wrap grid gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section aria-labelledby="vraag">
          {stale && (
            // Honest instead of silent: the static page was generated on another
            // day, and the question above has just been brought up to date.
            <p className="mb-5 rounded-xl border border-dashed border-ink-150 px-3 py-2 text-2xs leading-relaxed text-ink-500">
              Deze pagina is gegenereerd op {buildDate}. De vraag hierboven is bijgewerkt naar
              vandaag ({today}, UTC).
            </p>
          )}
          <h2 id="vraag" className="text-xl font-semibold tracking-tight text-ink-950">
            {question.question}
          </h2>
          <p className="mt-1.5 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
            {question.topic}
          </p>

          <ol className="mt-6 space-y-2.5">
            {options.map((option, index) => {
              const isCorrect = index === correct;
              const isPicked = index === picked;
              return (
                <li key={option}>
                  <button
                    type="button"
                    onClick={() => answer(index)}
                    disabled={answered}
                    aria-pressed={isPicked}
                    className={cn(
                      'flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-200',
                      !answered &&
                        'border-ink-100 bg-white hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-soft',
                      answered && isCorrect && 'border-jade-300 bg-jade-50',
                      answered && isPicked && !isCorrect && 'border-ember-300 bg-ember-50',
                      answered && !isCorrect && !isPicked && 'border-ink-100 bg-white opacity-60'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-3xs font-semibold',
                        answered && isCorrect
                          ? 'border-jade-500 bg-jade-500 text-ink-950'
                          : answered && isPicked
                            ? 'border-ember-500 bg-ember-500 text-ink-950'
                            : 'border-ink-200 text-ink-500'
                      )}
                      aria-hidden="true"
                    >
                      {answered && isCorrect ? (
                        <CheckCircle2 size={13} />
                      ) : answered && isPicked ? (
                        <XCircle size={13} />
                      ) : (
                        String.fromCharCode(65 + index)
                      )}
                    </span>
                    <span className="text-sm leading-relaxed text-ink-800">{option}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div aria-live="polite" className="mt-5 min-h-6 text-sm">
            {!answered && <span className="sr-only">Nog geen antwoord gekozen.</span>}
            {answered && (
              <p className={cn('font-medium', chosen ? 'text-jade-700' : 'text-ember-700')}>
                {chosen
                  ? 'Goed. De uitleg staat hieronder.'
                  : 'Niet goed — maar de uitleg is het punt, niet de score.'}
              </p>
            )}
          </div>

          {answered && (
            <div className="mt-6 rounded-2xl border border-ink-100 bg-global-wash/60 p-5">
              <h3 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-500">
                Waarom
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">{question.explanation}</p>
              <p className="mt-3 text-2xs leading-relaxed text-ink-400">
                Educatief, geen protocol. Volg altijd de richtlijn van uw eigen afdeling.
              </p>
            </div>
          )}

          {answered && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-2 rounded-full border border-ink-200 px-4 py-2 text-xs font-medium text-ink-700 transition-colors hover:border-ink-300 hover:text-ink-950"
              >
                {copied ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                {copied ? 'Gekopieerd' : 'Kopieer resultaat'}
              </button>
              <ButtonLink
                to="/academie/quiz"
                variant="outline"
                iconLeft={<Share2 size={14} />}
                iconRight={<ArrowRight size={14} />}
              >
                Oefen met een volledige quiz
              </ButtonLink>
            </div>
          )}

          {answered && (
            <div className="mt-4 rounded-xl border border-dashed border-ink-150 p-3">
              <p className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">
                Deel zonder te verklappen
              </p>
              <p className="mt-1 break-words text-sm text-ink-700">{share}</p>
            </div>
          )}
        </section>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-500">
              Uw reeks
            </h2>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-4xl leading-none tracking-tighter text-ink-950">
                {alive ? streak.current : 0}
              </span>
              <span className="text-xs text-ink-400">dagen op rij</span>
            </div>
            <p className="mt-2 text-2xs leading-relaxed text-ink-400">
              Beste reeks: {streak.best}. Alleen op dit apparaat opgeslagen — geen account, geen
              server, geen tracking.
            </p>
            {!alive && streak.last && (
              <p className="mt-3 text-2xs leading-relaxed text-ink-400">
                De vorige reeks stopte op {streak.last}. Antwoord vandaag om opnieuw te beginnen.
              </p>
            )}
          </div>

          <div className="card p-5">
            <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-500">
              Hoe dit werkt
            </h2>
            <ul className="mt-3 space-y-2 text-2xs leading-relaxed text-ink-500">
              <li>De vraag wisselt om middernacht UTC, voor iedereen tegelijk.</li>
              <li>Elke vraag komt één keer langs voordat er iets herhaalt.</li>
              <li>Uw antwoord van vandaag blijft staan als u de pagina herlaadt.</li>
            </ul>
          </div>

          <Link
            to="/academie"
            className="flex items-center justify-between rounded-2xl border border-ink-100 bg-white p-4 text-sm text-ink-700 transition-colors hover:border-ink-300 hover:text-ink-950"
          >
            Terug naar de academie
            <ChevronRight size={15} aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </>
  );
}
