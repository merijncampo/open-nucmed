import { Link } from 'react-router-dom';
import { ArrowRight, Atom, Compass, Search } from 'lucide-react';
import { ButtonLink } from '../components/ui/Button';
import { useSeo } from '../lib/seo';
import { PROCEDURES } from '../content/procedures';

const QUICK_LINKS = [
  { to: '/onderzoeken', label: 'Onderzoeken van A–Z' },
  { to: '/voorbereiding', label: 'Voorbereiding' },
  { to: '/veiligheid', label: 'Stralingsveiligheid' },
  { to: '/academie', label: 'Academie' },
  { to: '/faq', label: 'Veelgestelde vragen' },
  { to: '/contact', label: 'Contact' },
];

export function NotFoundPage() {
  useSeo({
    title: 'Pagina niet gevonden',
    description: 'Deze pagina bestaat niet of is verplaatst.',
    path: '/404',
    noindex: true,
  });

  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-grid opacity-30 mask-fade-b"
        aria-hidden="true"
      />
      <div className="wrap relative flex min-h-[72vh] flex-col items-center justify-center py-24 text-center">
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-32 w-32 animate-orbit rounded-full border border-dashed border-jade-300">
              <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-jade-500" />
            </div>
          </div>
          <div className="flex h-24 w-24 items-center justify-center rounded-full border border-ink-150 bg-white text-ink-900 shadow-soft">
            <Atom size={34} />
          </div>
        </div>

        <p className="font-mono text-2xs uppercase tracking-[0.22em] text-ink-400">fout 404</p>
        <h1 className="display mt-3 text-[2.5rem] text-ink-950 sm:text-6xl">
          Deze tracer is <span className="italic text-jade-700">vervallen.</span>
        </h1>
        <p className="lede mx-auto mt-4 max-w-md text-base">
          De pagina die u zoekt bestaat niet meer of is verplaatst. Misschien vindt u hieronder wat
          u zocht.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/" iconRight={<ArrowRight size={15} />}>
            Naar de homepage
          </ButtonLink>
          <ButtonLink to="/zoeken" variant="outline" iconLeft={<Search size={15} />}>
            Zoeken
          </ButtonLink>
        </div>

        <div className="mt-12 w-full max-w-2xl">
          <p className="mb-3 flex items-center justify-center gap-1.5 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
            <Compass size={11} /> Snel naar
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {QUICK_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="rounded-full border border-ink-150 bg-white/70 px-3 py-1.5 text-xs text-ink-600 transition-all hover:-translate-y-px hover:border-ink-300 hover:bg-white hover:text-ink-950"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-10 w-full max-w-2xl border-t border-ink-100 pt-6">
          <p className="mb-3 font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">
            Populaire onderzoeken
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {PROCEDURES.slice(0, 6).map((p) => (
              <Link
                key={p.slug}
                to={`/onderzoeken/${p.slug}`}
                className="rounded-full bg-global-wash px-3 py-1.5 text-2xs text-ink-600 transition-colors hover:bg-ink-900 hover:text-white"
              >
                {p.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
