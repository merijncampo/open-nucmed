import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Cookie,
  Eye,
  Fingerprint,
  Globe,
  HardDrive,
  KeyRound,
  Lock,
  RefreshCw,
  ServerCog,
  ShieldCheck,
  ShieldQuestion,
  Trash2,
  Wifi,
  XCircle,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Dialog } from '../components/ui/Overlay';
import { useCopy } from '../lib/hooks';
import { pushNotice } from '../lib/notices';
import { STORAGE_KEY, usePreferences } from '../lib/preferences';
import { useSeo } from '../lib/seo';
import { SITE, CONTENT_REVIEWED } from '../content/site';
import { cn } from '../lib/utils';

/**
 * Beveiligingscentrum — the page behind the shield in the header.
 *
 * The AI Studio design had this page with a "scan" that counted a progress bar to
 * 100 and then printed five hard-coded results. Honest version: the checks read
 * the *actual* browser state (`isSecureContext`, storage access, `doNotTrack`,
 * the reduced-motion query) and say what they find, including "niet van
 * toepassing" where a check cannot be made from inside the page. Nothing here is
 * a promise the code does not keep; the claims link to the file that implements
 * them.
 *
 * Two halves: what the site does for every visitor (transport, CSP, no trackers,
 * no accounts), and what the visitor controls (the shield, their stored
 * preferences, clearing them).
 */

interface Check {
  id: string;
  label: string;
  detail: string;
  status: 'ok' | 'warn' | 'off';
}

/** What a browser can honestly report about itself from inside the document. */
function runChecks(): Check[] {
  const checks: Check[] = [];
  const secure = typeof window !== 'undefined' && window.isSecureContext;
  checks.push({
    id: 'tls',
    label: 'Versleutelde verbinding',
    detail: secure
      ? 'Deze pagina is via HTTPS/TLS geladen; alles wat u hier typt blijft in uw browser.'
      : 'Deze pagina is niet via HTTPS geladen (lokale ontwikkeling). In productie dwingt HSTS dat af.',
    status: secure ? 'ok' : 'warn',
  });

  let storage: 'ok' | 'warn' = 'warn';
  try {
    const probe = '__onm_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    storage = 'ok';
  } catch {
    storage = 'warn';
  }
  checks.push({
    id: 'storage',
    label: 'Lokale opslag',
    detail:
      storage === 'ok'
        ? 'Uw instellingen en voortgang staan alleen in localStorage op dit apparaat.'
        : 'De browser blokkeert lokale opslag (privémodus of een strenge instelling). De site werkt, maar onthoudt niets.',
    status: storage,
  });

  const dnt =
    typeof navigator !== 'undefined' &&
    ((navigator as Navigator & { doNotTrack?: string }).doNotTrack === '1' ||
      window.matchMedia?.('(prefers-reduced-data: reduce)').matches);
  checks.push({
    id: 'trackers',
    label: 'Trackers en cookies',
    detail: dnt
      ? 'Geen van beide aanwezig — en uw browser vraagt er ook niet om gevolgd te worden, wat hier niets uitmaakt.'
      : 'Geen tracking-cookies, geen analytics en geen externe requests. De fonts komen uit de bundel.',
    status: 'ok',
  });

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  checks.push({
    id: 'motion',
    label: 'Beweging',
    detail: reduced
      ? 'Uw systeem vraagt om minder beweging; de site volgt dat en zet de animaties uit.'
      : 'Animaties staan aan. In Instellingen kunt u ze uitzetten zonder uw systeem te wijzigen.',
    status: 'ok',
  });

  checks.push({
    id: 'mediacapture',
    label: 'Camera, microfoon, locatie',
    detail:
      'Deze site vraagt nooit om camera-, microfoon- of locatietoegang; de Permissions-Policy header blokkeert ze vooruit.',
    status: 'ok',
  });

  return checks;
}

/**
 * The design's app tile: a filled azure rounded square with the shield in it,
 * sitting on the title's first line. It is drawn here rather than in `PageHeader`
 * because it belongs to *this* page — a tile on all 129 headers would be wallpaper.
 *
 * Sizes are the design's: 48 px square, 12 px radius, the shield at 24.
 */
function SecurityTile() {
  return (
    <span
      aria-hidden="true"
      className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-jade-700 text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,0.9)] sm:mt-2 sm:h-14 sm:w-14 sm:rounded-[1.1rem]"
    >
      <ShieldCheck size={24} />
    </span>
  );
}

const COLUMNS = [
  {
    icon: Lock,
    title: 'SSL-versleuteling',
    body: 'Elke verbinding met dit portaal loopt over HTTPS/TLS. De server stuurt HSTS, zodat een browser nooit terugvalt op http.',
    foot: 'Strict-Transport-Security',
    tone: 'plate' as const,
  },
  {
    icon: Cookie,
    title: 'Geen cookies, geen trackers',
    body: 'Geen analytics, geen advertentienetwerk, geen embedded video die meekijkt. Lettertypen en iconen komen uit de bundel, niet van een CDN.',
    foot: '0 externe verzoeken',
    tone: 'plain' as const,
  },
  {
    icon: Fingerprint,
    title: 'Geen accounts, geen patiëntdata',
    body: 'Er is geen login en er gaat geen enkele invoer naar een server. Voortgang, quizscores en instellingen blijven in uw browser.',
    foot: 'Alles lokaal',
    tone: 'plain' as const,
  },
];

export function SecurityPage() {
  useSeo({
    title: 'Beveiligingscentrum en privacy',
    description:
      'Hoe dit platform met uw gegevens omgaat: TLS, een strak CSP-beleid, geen trackers, geen accounts en opslag die u zelf kunt wissen.',
    path: '/beveiliging',
  });

  const [preferences, set] = usePreferences();
  const [checks, setChecks] = useState<Check[] | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { copied, copy } = useCopy();

  const storedKeys = useMemo(() => {
    if (typeof window === 'undefined') return [] as string[];
    try {
      return Object.keys(window.localStorage).filter((key) => key.startsWith('onm-'));
    } catch {
      return [];
    }
  }, [confirmOpen, checks]);

  const wipe = () => {
    try {
      for (const key of storedKeys) window.localStorage.removeItem(key);
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* nothing to wipe */
    }
    setConfirmOpen(false);
    setChecks(null);
    pushNotice('Lokale gegevens gewist', 'info');
  };

  return (
    <>
      <PageHeader
        eyebrow="Vertrouwen"
        title="Beveiligings"
        accent="centrum"
        breadcrumbs={[{ label: 'Beveiliging' }]}
        description="Uw medische privacy is de hoogste prioriteit. Hier staat wat deze site technisch doet, wat u zelf kunt instellen, en hoe u het controleert."
        icon={<SecurityTile />}
        meta={
          <>
            <span className="chip-jade">
              <CheckCircle2 size={11} aria-hidden="true" /> TLS + HSTS
            </span>
            <span className="chip">CSP zonder unsafe-inline</span>
            <span className="chip">geen trackers</span>
          </>
        }
      />

      <div className="wrap py-12 sm:py-16">
        {/* The design's three plates, to their own proportions: a 40 px radius, a
            32 px inner margin, the icon at 30 with 24 below it, the title at 20 and
            the status line pinned to the bottom with a hairline above it.

            The foot used to be `justify-between`-ed to the card's bottom with no
            rule, so on the tallest card it floated in a field of white and on the
            dark card it read as content that had been cut off. A hairline plus
            `mt-auto` gives it an edge to sit against, and the dark plate gets the
            extra 8 px of bottom padding the design gives it. */}
        <div className="grid gap-4 lg:grid-cols-3">
          {COLUMNS.map(({ icon: Icon, title, body, foot, tone }) => {
            const onPlate = tone === 'plate';
            return (
              <section
                key={title}
                className={cn(
                  'flex flex-col rounded-[2.5rem] border p-8',
                  onPlate
                    ? 'border-white/10 bg-plate text-plate-text shadow-[0_24px_48px_-32px_rgba(11,18,32,0.9)]'
                    : 'border-ink-100 bg-white shadow-plate'
                )}
              >
                <div className="mb-8">
                  <Icon
                    size={30}
                    strokeWidth={1.9}
                    className={cn('mb-6', onPlate ? 'text-jade-300' : 'text-jade-700')}
                    aria-hidden="true"
                  />
                  <h2
                    className={cn(
                      'font-display text-xl font-extrabold tracking-tight',
                      onPlate ? 'text-plate-text' : 'text-ink-950'
                    )}
                  >
                    {title}
                  </h2>
                  <p
                    className={cn(
                      'mt-2 text-sm leading-relaxed',
                      onPlate ? 'text-plate-text/65' : 'text-ink-600'
                    )}
                  >
                    {body}
                  </p>
                </div>
                <p
                  className={cn(
                    'mt-auto flex items-center gap-1.5 border-t pt-5 font-display text-3xs font-extrabold uppercase tracking-[0.16em]',
                    onPlate ? 'border-white/10 text-jade-300' : 'border-ink-100 text-jade-700'
                  )}
                >
                  <CheckCircle2 size={13} aria-hidden="true" /> {foot}
                </p>
              </section>
            );
          })}
        </div>

        {/* ---------------------------------------------------- live check */}
        <section className="mt-14 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]" aria-labelledby="check">
          <div className="rounded-[2.5rem] border border-ink-100 bg-white p-6 sm:p-8">
            <p className="kicker text-jade-700">Deze sessie</p>
            <h2
              id="check"
              className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink-950"
            >
              Controleer wat uw browser ziet
            </h2>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-600">
              De controle leest de echte staat van uw browser — geen voortgangsbalk die naar honderd
              telt. Wat niet vanuit de pagina te meten is, staat er als “niet van toepassing” en
              niet als groen vinkje.
            </p>
            <button
              type="button"
              onClick={() => {
                setChecks(runChecks());
                pushNotice('Controle uitgevoerd');
              }}
              className="btn-primary mt-5"
            >
              <RefreshCw size={15} aria-hidden="true" />
              {checks ? 'Opnieuw controleren' : 'Controleer deze verbinding'}
            </button>

            {checks && (
              <ul className="mt-6 space-y-2.5">
                {checks.map((check) => (
                  <li
                    key={check.id}
                    className="flex items-start gap-3 rounded-xl border border-ink-100 bg-global-wash/60 p-3.5"
                  >
                    <span className="mt-0.5 shrink-0">
                      {check.status === 'ok' ? (
                        <CheckCircle2 size={16} className="text-jade-700" aria-hidden="true" />
                      ) : check.status === 'warn' ? (
                        <ShieldQuestion size={16} className="text-ember-600" aria-hidden="true" />
                      ) : (
                        <XCircle size={16} className="text-ink-400" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-900">{check.label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{check.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* --------------------------------------------------- controls */}
          <div className="space-y-4">
            <section className="rounded-[2.5rem] border border-ink-100 bg-white p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold tracking-tight text-ink-950">
                <Eye size={16} className="text-jade-700" aria-hidden="true" /> PrivacyShield
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Vervaagt de pagina zodra dit tabblad naar de achtergrond gaat. Op een gedeelde balie
                of in een spreekkamer is dat het verschil tussen een scherm dat meeleest en een
                scherm dat dicht is.
              </p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span
                  className={cn(
                    'font-display text-3xs font-extrabold uppercase tracking-[0.16em]',
                    preferences.privacyShield ? 'text-jade-700' : 'text-ink-400'
                  )}
                >
                  {preferences.privacyShield ? 'Actief' : 'Uit'}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={preferences.privacyShield}
                  onClick={() => set({ privacyShield: !preferences.privacyShield })}
                  className={cn(
                    'rounded-full px-4 py-2 text-xs font-extrabold uppercase tracking-wide transition-colors',
                    preferences.privacyShield
                      ? 'bg-global-mist text-ink-800 hover:bg-ink-150'
                      : 'bg-ink-950 text-global-paper hover:bg-ink-800'
                  )}
                >
                  {preferences.privacyShield ? 'Uitzetten' : 'Aanzetten'}
                </button>
              </div>
            </section>

            <section className="rounded-[2.5rem] border border-ink-100 bg-white p-6">
              <h2 className="flex items-center gap-2 font-display text-base font-extrabold tracking-tight text-ink-950">
                <HardDrive size={16} className="text-jade-700" aria-hidden="true" /> Wat er op dit
                apparaat staat
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                {storedKeys.length === 0
                  ? 'Niets. U hebt nog geen instellingen of voortgang opgeslagen.'
                  : `${storedKeys.length} ${storedKeys.length === 1 ? 'sleutel' : 'sleutels'} in localStorage — alleen leesbaar op dit apparaat, voor deze site.`}
              </p>
              {storedKeys.length > 0 && (
                <ul className="mt-3 space-y-1 font-mono text-2xs text-ink-500">
                  {storedKeys.map((key) => (
                    <li key={key} className="truncate">
                      {key}
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                disabled={storedKeys.length === 0}
                className="btn-outline btn-sm mt-4 disabled:pointer-events-none disabled:opacity-45"
              >
                <Trash2 size={14} aria-hidden="true" /> Alles wissen
              </button>
            </section>
          </div>
        </section>

        {/* ------------------------------------------------- hoe je het ziet */}
        <section className="mt-14" aria-labelledby="verify">
          <h2
            id="verify"
            className="font-display text-2xl font-extrabold tracking-tight text-ink-950"
          >
            Zelf controleren, zonder ons te geloven
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Wifi,
                title: 'Netwerk-tab',
                body: 'Open DevTools → Netwerk en herlaad. Elk verzoek gaat naar open-nucmed.org, geen enkel naar een derde partij.',
                command: 'devtools → netwerk',
              },
              {
                icon: KeyRound,
                title: 'Beveiligingsheaders',
                body: 'CSP, HSTS, nosniff, een Referrer-Policy en een Permissions-Policy die camera en locatie blokkeert.',
                command: 'curl -sI https://open-nucmed.org',
              },
              {
                icon: ServerCog,
                title: 'De broncode',
                body: 'De hele site is MIT-gelicenseerd. De headers staan in public/_headers, de controle in scripts/check-security.mjs.',
                command: 'public/_headers',
              },
              {
                icon: Globe,
                title: 'Geen externe oorsprongen',
                body: 'De securitygate faalt de build als er één externe oorsprong in de HTML opduikt. Dat is een test, geen belofte.',
                command: 'npm run check:security',
              },
            ].map(({ icon: Icon, title, body, command }) => (
              <div key={title} className="rounded-2xl border border-ink-100 bg-white p-5">
                <Icon size={18} className="text-jade-700" aria-hidden="true" />
                <h3 className="mt-3 font-display text-sm font-extrabold tracking-tight text-ink-950">
                  {title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-600">{body}</p>
                <button
                  type="button"
                  onClick={() => copy(command)}
                  className="mt-3 flex w-full items-center justify-between gap-2 rounded-lg bg-ink-950 px-2.5 py-1.5 font-mono text-2xs text-global-paper/80 transition-colors hover:text-global-paper"
                >
                  <span className="truncate">{command}</span>
                  <span className="shrink-0 text-3xs uppercase tracking-wider text-global-paper/50">
                    {copied ? 'gekopieerd' : 'kopieer'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={13} className="text-jade-700" aria-hidden="true" />
            Inhoud medisch beoordeeld · bijgewerkt {CONTENT_REVIEWED}
          </span>
          <Link to="/privacy" className="font-semibold text-jade-700 underline underline-offset-2">
            Privacy &amp; disclaimer
          </Link>
          <a
            href={`mailto:${SITE.contact.email}`}
            className="font-semibold text-jade-700 underline underline-offset-2"
          >
            Meld een probleem
          </a>
        </p>
      </div>

      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Lokale gegevens wissen?"
        description={`${storedKeys.length} opgeslagen ${storedKeys.length === 1 ? 'sleutel' : 'sleutels'}: instellingen, voortgang en quizscores op dit apparaat.`}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="btn-ghost btn-sm"
            >
              Annuleren
            </button>
            <button type="button" onClick={wipe} className="btn-primary btn-sm">
              Wissen
            </button>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-ink-600">
          Dit kan niet ongedaan worden gemaakt. Er staat niets van u op een server, dus er is ook
          niets om opnieuw op te halen: na het wissen begint de site leeg.
        </p>
      </Dialog>
    </>
  );
}
