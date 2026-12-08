import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';
import { FOOTER_GROUPS, SITE } from '../../content/site';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-24 border-t border-ink-100 bg-global-wash/60">
      <div className="wrap py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_2fr]">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-sm leading-relaxed text-ink-500">
              Een open, vendor-neutraal kennisplatform over nucleaire geneeskunde — geschreven voor
              patiënten, studenten en klinische professionals.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <span className="chip-jade">
                <ShieldCheck size={11} /> medisch gecontroleerd
              </span>
              <span className="chip">MIT-licentie</span>
              <span className="chip">WCAG 2.2 AA</span>
            </div>

            <div className="mt-7 rounded-2xl border border-ink-100 bg-white/70 p-4">
              <p className="text-xs leading-relaxed text-ink-500">
                <span className="font-semibold text-ink-800">Geen medisch advies.</span>{' '}
                {SITE.disclaimer}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h2 className="mb-3.5 font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">
                  {group.title}
                </h2>
                <ul className="space-y-2.5">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.to}-${link.label}`}>
                      <Link
                        to={link.to}
                        className="group inline-flex items-center gap-1 text-xs text-ink-600 transition-colors hover:text-ink-950"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-ink-150/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-400">
            <span>© {year} OpenNucMed</span>
            <Link to="/privacy" className="hover:text-ink-800">
              Privacy
            </Link>
            <Link to="/privacy#disclaimer" className="hover:text-ink-800">
              Disclaimer
            </Link>
            <Link to="/contact" className="hover:text-ink-800">
              Contact
            </Link>
            <a
              href={SITE.contact.github}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1 hover:text-ink-800"
            >
              GitHub <ArrowUpRight size={11} />
            </a>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-ink-400">
            Gebouwd met <Heart size={11} className="text-ember-400" aria-hidden="true" /> voor de
            nucleaire geneeskunde · v{SITE.version}
          </p>
        </div>
      </div>
    </footer>
  );
}
