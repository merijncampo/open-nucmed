import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Coins,
  Flag,
  GitPullRequest,
  Handshake,
  Mail,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { ButtonLink } from '../components/ui/Button';
import { SITE } from '../content/site';
import {
  FUNDING_ALLOCATION,
  FUNDING_CHANNELS,
  FUNDING_TERMS,
  PARTNER_EMAIL,
  PARTNER_PRINCIPLES,
  PARTNER_TRACKS,
} from '../content/partners';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

const STATUS_LABEL = {
  actief: 'loopt',
  gezocht: 'gezocht',
  voorstel: 'op verzoek',
} as const;

const STATUS_CLASS = {
  actief: 'chip-jade',
  gezocht: 'chip',
  voorstel: 'chip',
} as const;

export function PartnersPage() {
  useSeo({
    title: 'Samenwerken en steunen',
    description:
      'Hoe u dit platform steunt zonder de inhoud te beïnvloeden: reviewen, code bijdragen, hergebruiken of doneren. Wat u krijgt, wat u nooit krijgt, en waar het geld heen gaat.',
    path: '/samenwerken',
  });

  const liveChannel = FUNDING_CHANNELS.find(
    (channel) => channel.id === 'open-collective' && channel.configured
  );
  const mailto = `mailto:${PARTNER_EMAIL}?subject=${encodeURIComponent(`[${SITE.name}] Samenwerking`)}`;

  return (
    <>
      <PageHeader
        eyebrow="Samenwerken"
        title="Steun die de inhoud"
        accent="niet verandert"
        breadcrumbs={[{ label: 'Samenwerken' }]}
        description="Dit platform is gratis, open source en vendor-neutraal. Dat kan alleen als ziekenhuizen, opleidingen en ontwikkelaars tijd of geld bijdragen — met één harde regel: niemand koopt een dosis, een protocol of een casus."
        meta={
          <>
            <span className="chip-jade">
              <ShieldCheck size={11} /> inhoud blijft onafhankelijk
            </span>
            <span className="chip">MIT-licentie</span>
            <span className="chip">geen patiëntdata</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        {/* Tracks ---------------------------------------------------------- */}
        <section aria-labelledby="sporen">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="eyebrow">Samenwerken</span>
              <h2 id="sporen" className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
                Vijf manieren om aan te haken
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-ink-500">
              Elk spoor begint klein en is opzegbaar. We vragen niet om een intentieverklaring maar
              om één concrete bijdrage.
            </p>
          </div>

          <ul className="mt-6 grid gap-4 lg:grid-cols-2">
            {PARTNER_TRACKS.map((track) => (
              <li
                key={track.id}
                className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-semibold text-ink-950">{track.title}</h3>
                  <span className={cn(STATUS_CLASS[track.status], 'shrink-0')}>
                    {STATUS_LABEL[track.status]}
                  </span>
                </div>
                <dl className="mt-3 space-y-2">
                  <div>
                    <dt className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">
                      Wat wij vragen
                    </dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-ink-700">{track.ask}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-3xs uppercase tracking-[0.14em] text-ink-400">
                      Wat u terugkrijgt
                    </dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-ink-600">{track.gives}</dd>
                  </div>
                </dl>
                <p className="mt-3 flex items-center gap-1.5 border-t border-ink-100 pt-3 text-2xs text-ink-500">
                  <Clock size={12} aria-hidden="true" /> {track.duration}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={mailto} className="btn-primary">
              <Mail size={14} /> Stel een samenwerking voor
            </a>
            <ButtonLink to="/contact" variant="outline" iconRight={<ArrowRight size={14} />}>
              Eerst een vraag stellen
            </ButtonLink>
          </div>
        </section>

        {/* Principles ------------------------------------------------------ */}
        <section aria-labelledby="principes" className="mt-16">
          <span className="eyebrow">Spelregels</span>
          <h2 id="principes" className="mt-2 text-2xl font-semibold tracking-tight text-ink-950">
            Wat een samenwerking nooit oplevert
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-500">
            Deze vier afspraken staan in elke samenwerking en zijn niet onderhandelbaar. Ze zijn er
            niet om streng te zijn, maar omdat een ziekenhuis dat dit platform gebruikt moet kunnen
            aantonen dat de inhoud niet van een leverancier komt.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {PARTNER_PRINCIPLES.map((principle) => (
              <div key={principle.title} className="rounded-2xl border border-ink-100 bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                  <ShieldCheck size={15} className="text-jade-600" aria-hidden="true" />
                  {principle.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-500">{principle.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Funding --------------------------------------------------------- */}
        <section id="steunen" aria-labelledby="steunen-titel" className="mt-16 scroll-mt-28">
          <span className="eyebrow">Steunen</span>
          <h2
            id="steunen-titel"
            className="mt-2 text-2xl font-semibold tracking-tight text-ink-950"
          >
            Geven, of iets beters doen
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-500">
            Een gift helpt, maar een nagelezen dosis helpt meer. Daarom staan de manieren om bij te
            dragen vóór de betaalknop, en is geen ervan een verkooppraatje.
          </p>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {FUNDING_CHANNELS.map((channel) => (
              <div
                key={channel.id}
                className={cn(
                  'rounded-3xl border p-5',
                  channel.configured
                    ? 'border-ink-100 bg-white shadow-soft'
                    : 'border-dashed border-ink-200 bg-global-wash/50'
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-ink-900">{channel.label}</p>
                  {channel.configured ? (
                    <CheckCircle2
                      size={16}
                      className="shrink-0 text-jade-600"
                      aria-label="beschikbaar"
                    />
                  ) : (
                    <Clock
                      size={16}
                      className="shrink-0 text-ink-400"
                      aria-label="nog niet actief"
                    />
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{channel.detail}</p>
                {channel.href ? (
                  <a
                    href={channel.href}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-cobalt-700 underline decoration-cobalt-300 underline-offset-2"
                    {...(channel.href.startsWith('http')
                      ? { target: '_blank', rel: 'noopener noreferrer' }
                      : {})}
                  >
                    {channel.configured && channel.id === 'open-collective'
                      ? 'Naar het grootboek'
                      : 'Openen'}
                    <ArrowRight size={12} aria-hidden="true" />
                  </a>
                ) : (
                  <p className="mt-3 text-2xs text-ink-400">
                    Nog niet actief. Een doneerlink verschijnt pas als het grootboek echt bestaat —
                    een knop naar niets is erger dan geen knop.
                  </p>
                )}
              </div>
            ))}
          </div>

          {!liveChannel && (
            <Alert tone="info" title="Online geven staat nog niet aan" className="mt-6">
              We willen eerst een publiek grootboek neerzetten waarin elke inkomst en uitgave
              zichtbaar is, in plaats van een losse betaallink. Tot die tijd kunt u wel bijdragen
              met tijd: één pagina nalezen is meer waard dan een tientje. Wilt u toch geven, mail
              dan naar{' '}
              <a className="underline" href={mailto}>
                {PARTNER_EMAIL}
              </a>
              ; we antwoorden met wat er nodig is en waar het heen gaat.
            </Alert>
          )}

          <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <Coins size={15} className="text-jade-600" aria-hidden="true" />
                Waar een bijdrage heen gaat
              </h3>
              <ul className="mt-3 space-y-3">
                {FUNDING_ALLOCATION.map((item) => (
                  <li key={item.title} className="flex gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-jade-500"
                    />
                    <div>
                      <p className="text-sm font-medium text-ink-900">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-ink-100 bg-white p-5 shadow-soft">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <Handshake size={15} className="text-jade-600" aria-hidden="true" />
                Voorwaarden, in twee kolommen
              </h3>
              <div className="mt-3 space-y-4">
                <div>
                  <p className="font-mono text-3xs uppercase tracking-[0.14em] text-jade-700">
                    U krijgt
                  </p>
                  <ul className="mt-1.5 space-y-1.5">
                    {FUNDING_TERMS.gets.map((term) => (
                      <li key={term} className="flex gap-2 text-xs leading-relaxed text-ink-600">
                        <CheckCircle2
                          size={13}
                          className="mt-0.5 shrink-0 text-jade-600"
                          aria-hidden="true"
                        />
                        {term}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-mono text-3xs uppercase tracking-[0.14em] text-ember-700">
                    U krijgt nooit
                  </p>
                  <ul className="mt-1.5 space-y-1.5">
                    {FUNDING_TERMS.neverGets.map((term) => (
                      <li key={term} className="flex gap-2 text-xs leading-relaxed text-ink-600">
                        <XCircle
                          size={13}
                          className="mt-0.5 shrink-0 text-ember-600"
                          aria-hidden="true"
                        />
                        {term}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Reuse ----------------------------------------------------------- */}
        <section aria-labelledby="hergebruik" className="mt-16">
          <div className="rounded-3xl border border-ink-100 bg-global-wash/60 p-6 sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-center">
              <div>
                <h2
                  id="hergebruik"
                  className="flex items-center gap-2 text-xl font-semibold tracking-tight text-ink-950"
                >
                  <GitPullRequest size={18} className="text-jade-600" aria-hidden="true" />
                  Zelf hosten is ook steun
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-600">
                  Een ziekenhuis dat zijn eigen kopie draait, maakt het project aantoonbaar
                  bruikbaar. Dat kost u één Docker-commando en levert ons de beste feedback die er
                  is: gedrag in een echte afdeling.
                </p>
                <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-ink-500">
                  <span className="flex items-center gap-1.5">
                    <Users size={12} aria-hidden="true" /> geen accounts of licenties per gebruiker
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Flag size={12} aria-hidden="true" /> eigen SITE_URL en eigen huisstijl
                  </span>
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <a
                  href={`${SITE.contact.github}#self-hosting`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  <GitPullRequest size={14} /> Naar de deployment-docs
                </a>
                <Link to="/status" className="btn-ghost">
                  <ShieldCheck size={14} /> Zie de kwaliteitspoorten
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
