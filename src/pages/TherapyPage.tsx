import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Atom,
  CheckCircle2,
  ChevronDown,
  Radio,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { Panel } from '../components/ui/Card';
import { ButtonLink } from '../components/ui/Button';
import { ContactCta } from '../components/shared/ContactCta';
import { THERAPIES, THERAPY_INTENT_STYLES } from '../content/therapies';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

export function TherapyPage() {
  const { hash } = useLocation();
  const [openId, setOpenId] = useState<string>(() => {
    // Deep links such as /therapie#therapy-lu-psma open (and scroll to) that therapy.
    const slug = hash.replace('#therapy-', '');
    return hash.startsWith('#therapy-') && THERAPIES.some((t) => t.slug === slug)
      ? slug
      : THERAPIES[0].slug;
  });

  // A hash arriving *after* mount (e.g. from the command palette) should also open it.
  useEffect(() => {
    const slug = hash.replace('#therapy-', '');
    if (hash.startsWith('#therapy-') && THERAPIES.some((t) => t.slug === slug)) setOpenId(slug);
  }, [hash]);

  useSeo({
    title: 'Radionuclidetherapie',
    description:
      'Behandelingen met radioactieve stoffen: radioactief jodium, 177Lu-PSMA, PRRT, Radium-223 en SIRT. Met werking, leefregels en bijwerkingen.',
    path: '/therapie',
  });

  const grouped = useMemo(
    () => ({
      beide: THERAPIES.filter((t) => t.intent === 'Beide' || t.intent === 'Curatief'),
      palliatief: THERAPIES.filter((t) => t.intent === 'Palliatief'),
    }),
    []
  );

  return (
    <>
      <PageHeader
        eyebrow="Behandelingen"
        title="Radionucliden"
        accent="therapie"
        breadcrumbs={[{ label: 'Therapie' }]}
        description="Soms is straling niet het middel om te kijken, maar om te behandelen. Deze behandelingen richten zich gericht op tumorweefsel of overactief weefsel."
        meta={
          <>
            <span className="chip-jade">{THERAPIES.length} behandelingen</span>
            <span className="chip">inclusief leefregels</span>
            <span className="chip">per radionuclide</span>
          </>
        }
        aside={
          <div className="rounded-2xl border border-ink-100 bg-white/70 p-4 shadow-plate">
            <p className="flex items-center gap-2 text-2xs text-ink-500">
              <ShieldCheck size={14} className="shrink-0 text-jade-600" />
              Uw afdeling geeft altijd een persoonlijk, juridisch geldig leefregelschema. Deze
              pagina helpt u begrijpen waaróm die regels bestaan.
            </p>
          </div>
        }
      />

      <div className="wrap py-12 sm:py-16">
        <Alert tone="warning" title="Behandeling is maatwerk">
          Of een therapie geschikt is, hangt af van tumortype, eerdere behandelingen, nierfunctie en
          beenmergreserve. Dit onderdeel beschrijft de principes — niet of een behandeling voor u
          geschikt is.
        </Alert>

        <section
          aria-labelledby="therapy-editorial"
          className="mt-6 rounded-2xl border border-ink-150 bg-white p-5"
        >
          <h2 id="therapy-editorial" className="font-display text-lg font-extrabold text-ink-950">
            Bron en beoordeling
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-700">
            Specifieke bronnen en een deskundige beoordeling zijn niet per behandeling vastgelegd.
            Dit zegt niet of eerder een beoordeling heeft plaatsgevonden. De instructies van uw
            eigen afdeling gaan altijd voor deze algemene informatie. Bekijk de{' '}
            <Link to="/over#bronnen" className="text-jade-700 underline">
              algemene bronnen en hun beperkingen
            </Link>
            .
          </p>
        </section>

        {[
          { key: 'beide', title: 'Gericht op genezing of controle', items: grouped.beide },
          {
            key: 'palliatief',
            title: 'Gericht op verlichting en kwaliteit van leven',
            items: grouped.palliatief,
          },
        ].map((group) => (
          <section key={group.key} className="mt-12">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-ink-300" />
              <h2 className="label-micro text-ink-500">{group.title}</h2>
            </div>

            <div className="space-y-3">
              {group.items.map((therapy) => {
                const open = openId === therapy.slug;
                const intent = THERAPY_INTENT_STYLES[therapy.intent];
                return (
                  <article
                    key={therapy.slug}
                    id={`therapy-${therapy.slug}`}
                    className={cn(
                      'overflow-hidden rounded-3xl border bg-white transition-all duration-300',
                      open
                        ? 'border-ink-200 shadow-lift'
                        : 'border-ink-100 shadow-plate hover:border-ink-200'
                    )}
                  >
                    <h3>
                      <button
                        onClick={() => setOpenId(open ? '' : therapy.slug)}
                        aria-expanded={open}
                        aria-controls={`therapy-panel-${therapy.slug}`}
                        className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-7"
                      >
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink-150 bg-global-wash text-ink-600">
                          <Atom size={19} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-[1.0625rem] font-semibold text-ink-950 tracking-tight">
                              {therapy.title}
                            </span>
                            <span className={intent.chip}>{therapy.intent}</span>
                          </span>
                          <span className="mt-0.5 block text-xs text-ink-400">
                            {therapy.subtitle} · {therapy.radionuclide}
                          </span>
                        </span>
                        <ChevronDown
                          size={18}
                          className={cn(
                            'shrink-0 text-ink-350 transition-transform duration-300',
                            open && 'rotate-180'
                          )}
                        />
                      </button>
                    </h3>

                    <div
                      id={`therapy-panel-${therapy.slug}`}
                      hidden={!open}
                      className="border-t border-ink-100 bg-global-paper"
                    >
                      <div className="grid gap-6 px-5 py-6 sm:px-7 lg:grid-cols-[1.2fr_1fr]">
                        <div>
                          <p className="prose-clinical">{therapy.mechanism}</p>

                          <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-ink-100 bg-ink-100 sm:grid-cols-4">
                            {[
                              ['Radionuclide', therapy.radionuclide],
                              ['Toediening', therapy.route.split(',')[0]],
                              ['Opname', therapy.admission.split(';')[0]],
                              ['Product', therapy.product.split(' ')[0]],
                            ].map(([label, value]) => (
                              <div key={label} className="bg-white p-3">
                                <p className="label-micro-sm">{label}</p>
                                <p className="mt-0.5 text-2xs font-medium leading-snug text-ink-800">
                                  {value}
                                </p>
                              </div>
                            ))}
                          </div>

                          <h4 className="mt-6 flex items-center gap-2 text-sm font-semibold text-ink-900">
                            <Stethoscope size={14} className="text-cobalt-600" /> Indicaties
                          </h4>
                          <ul className="mt-2 space-y-1.5">
                            {therapy.indications.map((ind) => (
                              <li key={ind} className="flex gap-2 text-xs text-ink-600">
                                <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-jade-600" />
                                {ind}
                              </li>
                            ))}
                          </ul>

                          <h4 className="mt-6 flex items-center gap-2 text-sm font-semibold text-ink-900">
                            <AlertTriangle size={14} className="text-ember-500" /> Bijwerkingen
                          </h4>
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {therapy.sideEffects.map((se) => (
                              <li
                                key={se}
                                className="rounded-full border border-ember-200/70 bg-ember-50/60 px-2.5 py-1 text-2xs text-ember-800"
                              >
                                {se}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-4">
                          <Panel
                            title="Leefregels na toediening"
                            icon={<Radio size={13} />}
                            tone="jade"
                          >
                            <p className="mb-3 text-xs font-semibold text-ink-800">
                              Volg altijd de persoonlijke instructies van uw eigen afdeling. De
                              onderstaande algemene voorbeelden kunnen daarvan verschillen.
                            </p>
                            <ul className="space-y-2">
                              {therapy.safetyRules.map((rule) => (
                                <li key={rule} className="flex gap-2 text-xs">
                                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-jade-600" />
                                  {rule}
                                </li>
                              ))}
                            </ul>
                          </Panel>

                          <div className="rounded-2xl border border-ink-100 bg-white p-5">
                            <h4 className="label-micro">Controle & follow-up</h4>
                            <ul className="mt-2.5 space-y-1.5">
                              {therapy.followUp.map((f) => (
                                <li key={f} className="flex gap-2 text-xs text-ink-600">
                                  <span className="font-mono text-2xs text-ink-350">→</span>
                                  {f}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <ButtonLink
                              to="/voorbereiding"
                              variant="outline"
                              size="sm"
                              iconRight={<ArrowRight size={13} />}
                            >
                              Voorbereiding
                            </ButtonLink>
                            <ButtonLink to="/veiligheid" variant="ghost" size="sm">
                              Veiligheidsregels
                            </ButtonLink>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}

        <div className="mt-14">
          <ContactCta
            title="Werkt uw afdeling met een ander protocol?"
            body="Protocollen verschillen. Deel uw lokale leefregels of dosimetrie-aanpak, zodat we de algemene uitleg scherper kunnen maken."
            subject="Therapieprotocol feedback"
            page="Radionuclidetherapie"
            issuePath="/therapie"
          />
        </div>

        <div className="mt-8 rounded-3xl border border-ink-100 bg-plate p-7 text-white sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
            <div>
              <h2 className="display text-3xl text-white sm:text-4xl">
                Theranostiek: <span className="text-jade-300">eerst kijken, dan behandelen.</span>
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/70">
                Theranostiek verbindt beeldvorming en behandeling. De uitkomst van een scan kan deel
                uitmaken van de afweging door het behandelteam. Welke behandeling geschikt is,
                bespreekt u met uw arts.
              </p>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              {[
                { label: 'Diagnose', value: '68Ga / 18F PET' },
                { label: 'Therapie', value: '177Lu / 90Y / 223Ra' },
                { label: 'Controle', value: 'Response PET/CT' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3"
                >
                  <span className="label-micro-sm text-white/70">{row.label}</span>
                  <span className="text-xs font-medium text-white">{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
