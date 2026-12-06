import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Atom,
  BookOpenCheck,
  Clock,
  FlaskConical,
  GraduationCap,
  Layers,
  Microscope,
  ScanLine,
  Sparkles,
  Target,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Reveal } from '../components/shared/Reveal';
import { ButtonLink } from '../components/ui/Button';
import { ACADEMY_MODULES, CASES } from '../content/academy';
import { RADIONUCLIDES } from '../content/radionuclides';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

const TOOLS = [
  {
    to: '/academie/casussen',
    icon: ScanLine,
    title: 'Casusbibliotheek',
    description:
      'Beoordeel synthetische PET/CT- en SPECT-scans, vorm een impressie en vergelijk met de leerpunten.',
    meta: `${CASES.length} casussen`,
  },
  {
    to: '/academie/isotopen',
    icon: Atom,
    title: 'Isotopenlab',
    description:
      'Bereken verval, activiteit en halveringstijd interactief met echte fysische parameters.',
    meta: `${RADIONUCLIDES.length} nucliden`,
  },
  {
    to: '/academie/quiz',
    icon: BookOpenCheck,
    title: 'Kennisquiz',
    description:
      'Tien vragen met directe uitleg over fysica, interpretatie, veiligheid en therapie.',
    meta: '10 vragen',
  },
  {
    to: '/academie/hotlab',
    icon: FlaskConical,
    title: 'Hotlab-simulator',
    description:
      'Doorloop een labeling, controleer rendement en leer aseptisch werken in de radiopharmacy.',
    meta: 'binnenkort',
    soon: true,
  },
];

export function AcademyPage() {
  useSeo({
    title: 'Academie voor nucleaire geneeskunde',
    description:
      'Interactieve leeromgeving met synthetische casussen, isotopenlab, fysica en toetsvragen voor MBRT-studenten, AIOS en technologen.',
    path: '/academie',
  });

  return (
    <>
      <PageHeader
        eyebrow="Academie"
        title="Oefenen zonder"
        accent="patiëntgegevens"
        breadcrumbs={[{ label: 'Academie' }]}
        description="Een leeromgeving met volledig synthetische beelden en open fysische modellen. Gratis, vendor-neutraal en bruikbaar in elk curriculum."
        meta={
          <>
            <span className="chip-jade">
              <GraduationCap size={11} /> voor studenten & AIOS
            </span>
            <span className="chip">geen PHI</span>
            <span className="chip">MIT-licentie</span>
          </>
        }
        aside={
          <div className="rounded-2xl border border-ink-100 bg-white/70 p-5 shadow-soft">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
                voortgang
              </span>
              <span className="font-display text-2xl text-ink-950">39%</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-global-mist">
              <div className="h-full w-[39%] rounded-full bg-gradient-to-r from-jade-400 to-jade-600" />
            </div>
            <p className="mt-2.5 text-2xs leading-relaxed text-ink-500">
              2 van 6 modules afgerond · lokaal opgeslagen, geen account nodig
            </p>
          </div>
        }
      />

      <div className="wrap py-12 sm:py-16">
        {/* Tools */}
        <section aria-labelledby="tools">
          <h2 id="tools" className="sr-only">
            Interactieve modules
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {TOOLS.map((tool, i) => (
              <Reveal key={tool.to} delay={i * 60}>
                {tool.soon ? (
                  <div className="flex h-full flex-col rounded-3xl border border-dashed border-ink-200 bg-white/50 p-6">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink-150 bg-global-wash text-ink-400">
                        <tool.icon size={20} />
                      </span>
                      <span className="chip">in ontwikkeling</span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink-600">
                      {tool.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-400">
                      {tool.description}
                    </p>
                  </div>
                ) : (
                  <Link
                    to={tool.to}
                    className="group flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-6 shadow-soft transition-all duration-300 ease-swift hover:-translate-y-1 hover:border-jade-200 hover:shadow-lift"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-jade-200 bg-jade-50 text-jade-700 transition-transform duration-300 group-hover:scale-105">
                        <tool.icon size={20} />
                      </span>
                      <span className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">
                        {tool.meta}
                      </span>
                    </div>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink-950">
                      {tool.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-500">
                      {tool.description}
                    </p>
                    <span className="mt-5 flex items-center gap-1 text-xs font-semibold text-jade-700">
                      Starten
                      <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                )}
              </Reveal>
            ))}
          </div>
        </section>

        {/* Curriculum */}
        <section className="mt-16" aria-labelledby="curriculum">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Curriculum</span>
              <h2 id="curriculum" className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
                Zes modulaire leertrajecten
              </h2>
            </div>
            <span className="chip">
              <Layers size={11} /> {ACADEMY_MODULES.reduce((n, m) => n + m.lessons, 0)} lessen
            </span>
          </div>

          <div className="mt-6 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-soft">
            <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left">
              <caption className="sr-only">Overzicht van academiemodules met niveau en voortgang</caption>
              <thead className="border-b border-ink-100 bg-global-wash/50">
                <tr className="font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                  <th scope="col" className="px-4 py-3 sm:px-6">Module</th>
                  <th scope="col" className="hidden px-4 py-3 md:table-cell">Niveau</th>
                  <th scope="col" className="hidden px-4 py-3 sm:table-cell">Duur</th>
                  <th scope="col" className="px-4 py-3 sm:px-6">Voortgang</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {ACADEMY_MODULES.map((mod) => (
                  <tr key={mod.id} id={mod.id} className="group transition-colors hover:bg-global-wash/40">
                    <td className="px-4 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-global-wash text-ink-500">
                          {mod.tag === 'Fysica' ? (
                            <Atom size={14} />
                          ) : mod.tag === 'Radiochemie' ? (
                            <FlaskConical size={14} />
                          ) : mod.tag === 'Radiologie' ? (
                            <Microscope size={14} />
                          ) : mod.tag === 'Veiligheid' ? (
                            <Target size={14} />
                          ) : mod.tag === 'Oncologie' ? (
                            <Sparkles size={14} />
                          ) : (
                            <GraduationCap size={14} />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink-900">
                            {mod.title}
                          </p>
                          <p className="mt-0.5 hidden text-xs text-ink-400 sm:block">
                            {mod.lessons} lessen · {mod.tag}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-4 py-4 md:table-cell">
                      <span className="chip">{mod.level}</span>
                    </td>
                    <td className="hidden px-4 py-4 sm:table-cell">
                      <span className="flex items-center gap-1 text-xs text-ink-500">
                        <Clock size={11} /> {mod.minutes} min
                      </span>
                    </td>
                    <td className="px-4 py-4 sm:px-6">
                      <div className="flex items-center gap-2.5">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-global-mist sm:w-24">
                          <div
                            className={cn(
                              'h-full rounded-full',
                              mod.progress === 100
                                ? 'bg-jade-500'
                                : mod.progress > 0
                                  ? 'bg-gradient-to-r from-jade-300 to-jade-500'
                                  : 'bg-transparent'
                            )}
                            style={{ width: `${mod.progress}%` }}
                          />
                        </div>
                        <span className="font-mono text-2xs tabular-nums text-ink-400">
                          {mod.progress}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        </section>

        {/* Case preview */}
        <section className="mt-16" aria-labelledby="cases">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Casussen</span>
              <h2 id="cases" className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
                Recente leercasussen
              </h2>
            </div>
            <ButtonLink to="/academie/casussen" variant="outline" iconRight={<ArrowRight size={14} />}>
              Alle casussen
            </ButtonLink>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CASES.map((c) => (
              <Link
                key={c.id}
                to={`/academie/casussen/${c.id}`}
                className="group rounded-2xl border border-ink-100 bg-white p-5 shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:border-ink-200 hover:shadow-lift"
              >
                <div className="flex items-center justify-between">
                  <span className="chip-cobalt">{c.modality}</span>
                  <span className="font-mono text-3xs uppercase tracking-[0.12em] text-ink-400">
                    {c.difficulty}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold tracking-tight text-ink-950 group-hover:text-jade-800">
                  {c.title}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500">{c.indication}</p>
                <div className="mt-4 flex items-center gap-3 border-t border-ink-100 pt-3 text-xs text-ink-400">
                  <span>{c.patientAge} jr</span>
                  <span aria-hidden="true">·</span>
                  <span>{c.sex === 'M' ? 'man' : 'vrouw'}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{c.tracer}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
