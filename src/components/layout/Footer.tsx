import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';
import { FOOTER_GROUPS, SITE } from '../../content/site';
import { HEADLINE_COUNTS } from '../../content/nav';

/**
 * The closing plate.
 *
 * The design ends its pages on a dark surface; the rest of the site is white. A
 * footer is the one block every visitor sees on every page, so it carries the
 * identity: the mark, one sentence about what this is, the counts as evidence
 * rather than adjectives, and then the links. Nothing here is a claim the
 * content cannot back up.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 bg-plate text-plate-text">
      <div className="wrap py-16 sm:py-20">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_2fr]">
          <div className="max-w-sm">
            <Logo tone="plate" />
            <p className="mt-6 text-sm leading-relaxed text-plate-text/65">
              Een open, vendor-neutraal kennisplatform over nucleaire geneeskunde — voor patiënten,
              studenten en klinische professionals. Geen advertenties, geen trackers, geen
              geneesmiddelenreclame.
            </p>

            <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {[
                // Literal counts from the nav module, not the content module: the
                // footer sits in the shell, and importing the catalogue here put
                // 18 kB of procedures into the entry chunk for three integers.
                { value: HEADLINE_COUNTS.procedures, label: 'onderzoeken' },
                { value: HEADLINE_COUNTS.therapies, label: 'therapieën' },
                { value: HEADLINE_COUNTS.hospitals, label: 'afdelingen' },
              ].map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-2xl font-extrabold tracking-tighter text-plate-text">
                    {stat.value}
                  </dt>
                  <dd className="mt-0.5 text-2xs leading-relaxed text-plate-text/60">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>

            {/* The design's footer row: the two professional associations the
                content follows, and the privacy page. They are the only external
                organisations this site names, which is why they are here rather
                than a logo wall — every other source is cited per page
                (`src/content/sources.ts`). */}
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-2xs">
              <a
                href="https://www.nvng.nl/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-plate-text/55 transition-colors hover:text-plate-text"
              >
                NVNG
                <span className="sr-only"> (opent in een nieuw venster)</span>
              </a>
              <a
                href="https://www.eanm.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-plate-text/55 transition-colors hover:text-plate-text"
              >
                EANM
                <span className="sr-only"> (opent in een nieuw venster)</span>
              </a>
              <Link
                to="/privacy"
                className="font-semibold text-plate-text/55 transition-colors hover:text-plate-text"
              >
                Privacy
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-jade-300/30 bg-jade-500/10 px-2.5 py-1 font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-jade-300">
                <ShieldCheck size={11} aria-hidden="true" /> medisch herzien
              </span>
              <span className="rounded-full border border-white/15 px-2.5 py-1 font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-plate-text/60">
                MIT-licentie
              </span>
              <span className="rounded-full border border-white/15 px-2.5 py-1 font-display text-3xs font-extrabold uppercase tracking-[0.14em] text-plate-text/60">
                WCAG 2.2 AA
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
            {FOOTER_GROUPS.map((group, index) => (
              // The id cannot be built from the title: "Voor patiënten" has a
              // space, and `aria-labelledby` splits on whitespace, so the label
              // pointed at three ids that do not exist.
              <nav key={group.title} aria-labelledby={`footer-groep-${index}`}>
                <h2
                  id={`footer-groep-${index}`}
                  className="font-display text-3xs font-extrabold uppercase tracking-[0.18em] text-plate-text/60"
                >
                  {group.title}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.to}-${link.label}`}>
                      <Link
                        to={link.to}
                        className="text-[0.8125rem] text-plate-text/70 transition-colors duration-200 hover:text-plate-text"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-7">
          <p className="max-w-3xl text-xs leading-relaxed text-plate-text/60">
            <span className="font-semibold text-plate-text/75">Geen medisch advies.</span>{' '}
            {SITE.disclaimer}
          </p>

          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-plate-text/60">
              <span>
                © {year} {SITE.name}
              </span>
              <Link to="/privacy" className="transition-colors hover:text-plate-text">
                Privacy
              </Link>
              <Link to="/privacy#disclaimer" className="transition-colors hover:text-plate-text">
                Disclaimer
              </Link>
              <Link to="/contact" className="transition-colors hover:text-plate-text">
                Contact
              </Link>
              <a
                href={SITE.contact.github}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 transition-colors hover:text-plate-text"
              >
                GitHub <ArrowUpRight size={11} aria-hidden="true" />
              </a>
            </div>
            <p className="text-xs text-plate-text/40">
              Onafhankelijk <span aria-hidden="true">·</span>{' '}
              <span className="text-plate-text/60">medisch-educatief portaal</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
