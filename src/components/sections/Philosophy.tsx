import { Activity, BookOpenCheck, HeartPulse, ShieldCheck } from 'lucide-react';
import { Reveal } from '../shared/Reveal';
import { HEADLINE_COUNTS } from '../../content/nav';

/**
 * The philosophy block from the design: one wide plate with a statement on the
 * left and four tiles on the right.
 *
 * The design labelled this "Medisch Expertise Centrum" — a claim this project
 * cannot make, and does not need to. What it can say is what it actually is: an
 * open, editable knowledge base with a named editorial process. The four tiles
 * are the same four domains as the design (technology, care, physiology,
 * quality), each with the number that backs it up instead of a superlative.
 */
const TILES = [
  {
    icon: Activity,
    title: 'Fysiologie',
    detail: 'Functie in beeld',
    note: 'Wat een tracer laat zien, en waarom.',
  },
  {
    icon: HeartPulse,
    title: 'Patiëntenzorg',
    detail: 'Rustige voorlichting',
    note: 'Voorbereiding, duur en nazorg in gewone taal.',
  },
  {
    icon: BookOpenCheck,
    title: 'Onderwijs',
    detail: 'Casussen en toets',
    note: 'Synthetische casussen, fysica en quizvragen.',
  },
  {
    icon: ShieldCheck,
    title: 'Zorgvuldigheid',
    detail: 'Bronnen en grenzen',
    note: 'Elke dosis met een bron, elke aanname benoemd.',
  },
] as const;

export function Philosophy() {
  return (
    <section className="wrap py-20 sm:py-24" aria-labelledby="filosofie">
      <Reveal>
        <div className="card overflow-hidden p-7 sm:p-10 lg:p-14">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-jade-500" aria-hidden="true" />
                <span className="kicker text-jade-700">Waar dit platform voor staat</span>
              </div>

              <h2 id="filosofie" className="display mt-5 text-[2.15rem] text-ink-950 sm:text-5xl">
                Complexe wetenschap, <span className="text-jade-600">in gewone taal.</span>
              </h2>

              <div className="mt-7 space-y-5 text-sm leading-[1.75] text-ink-600 sm:text-base">
                <p>
                  Nucleaire geneeskunde zit op het snijvlak van fysica, farmacologie en kliniek. Dat
                  maakt de uitleg lastig, niet omdat de materie te ingewikkeld is, maar omdat
                  niemand de tijd heeft om hem van begin af aan op te bouwen:{' '}
                  <span className="font-medium text-ink-900">
                    de een krijgt een folder van twee kantjes, de ander een collegedictaat.
                  </span>
                </p>
                <p>
                  Dit platform doet hetzelfde verhaal in drie tempo's: één alinea die u geruststelt
                  vóór uw afspraak, één pagina die het protocol stap voor stap uitlegt, en één
                  verdieping met de fysica erachter. Dezelfde bron, dezelfde getallen — alleen de
                  diepte verschilt.
                </p>
                <p>
                  Waar de praktijk per ziekenhuis verschilt, staat dat erbij. Waar een getal een
                  aanname is, staat de bron ernaast. En waar iets niet te onderbouwen valt, staat
                  het er niet.
                </p>
              </div>

              <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ink-100 pt-7 sm:grid-cols-3">
                {[
                  { value: String(HEADLINE_COUNTS.procedures), label: 'onderzoeken uitgelegd' },
                  { value: String(HEADLINE_COUNTS.therapies), label: 'therapieën' },
                  { value: String(HEADLINE_COUNTS.hospitals), label: 'afdelingen op de kaart' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="font-display text-3xl font-extrabold text-ink-950 tracking-tighter">
                      {stat.value}
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-ink-500">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="lg:col-span-5">
              {/* The design staggers the second column: the right-hand tiles sit
                  half a tile lower, so the block reads as a composition instead of
                  a table. `even:` is the second column in a two-up grid at every
                  width this list is shown at. */}
              <ul className="grid grid-cols-2 gap-x-3 gap-y-3 [&>li:nth-child(even)]:mt-6">
                {TILES.map((tile) => (
                  <li
                    key={tile.title}
                    className="rounded-2xl border border-ink-100 bg-global-wash/60 p-4 transition-colors duration-300 hover:border-ink-200 hover:bg-white sm:p-5"
                  >
                    <tile.icon size={18} className="text-jade-600" aria-hidden="true" />
                    <p className="mt-4 font-display text-sm font-extrabold text-ink-950 tracking-tight">
                      {tile.title}
                    </p>
                    <p className="mt-0.5 label-micro-sm text-jade-700">{tile.detail}</p>
                    <p className="mt-2 text-xs leading-relaxed text-ink-500">{tile.note}</p>
                  </li>
                ))}
              </ul>

              <p className="mt-5 rounded-xl bg-jade-50 px-4 py-3 text-xs leading-relaxed text-jade-900">
                Alles op deze site is open source en na te lezen. De medische inhoud wordt
                redactioneel herzien; de datum van de laatste controle staat bij elk onderwerp.
              </p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
