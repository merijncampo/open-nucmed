import { ArrowUpRight, GitFork, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { SITE } from '../content/site';
import { useSeo } from '../lib/seo';

const CONTACT_OPTIONS = [
  {
    title: 'Inhoudelijke correctie',
    description: 'Meld een mogelijke fout met de pagina en, als u die heeft, een bron.',
    template: 'medische-fout.yml',
  },
  {
    title: 'Technisch probleem',
    description: 'Vertel wat niet werkt en hoe het probleem te reproduceren is.',
    template: 'bug.yml',
  },
  {
    title: 'Meewerken of samenwerken',
    description: 'Stel een bijdrage of samenwerking voor zonder persoonlijke gegevens te delen.',
    template: 'samenwerking.yml',
  },
] as const;

export function ContactPage() {
  useSeo({
    title: 'Contact & feedback',
    description: 'Meld een inhoudelijke fout, technisch probleem of voorstel via GitHub.',
    path: '/contact',
  });

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Feedback maakt"
        accent="dit platform beter"
        breadcrumbs={[{ label: 'Contact' }]}
        description="Een correctie, een technisch probleem of een voorstel: kies hieronder de juiste route."
        meta={<span className="chip">open source</span>}
      />
      <div className="wrap space-y-6 py-10 sm:py-14">
        <Alert tone="warning" title="Voor persoonlijke medische vragen">
          Neem contact op met uw eigen behandelaar of afdeling nucleaire geneeskunde. Deel geen
          patiëntgegevens, persoonlijke gegevens of scanbeelden op GitHub.
        </Alert>
        <section aria-labelledby="contact-opties">
          <h2 id="contact-opties" className="font-display text-xl font-extrabold text-ink-950">
            Een melding of voorstel doen
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">
            GitHub-issues zijn openbaar en vereisen een GitHub-account. Er is op dit moment geen
            bevestigd e-mailadres voor dit project; deze pagina verstuurt niets automatisch.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {CONTACT_OPTIONS.map((option) => (
              <article
                key={option.template}
                className="rounded-3xl border border-ink-100 bg-white p-5 shadow-plate"
              >
                <GitFork size={18} className="text-jade-700" aria-hidden="true" />
                <h3 className="mt-3 font-display text-base font-bold text-ink-950">
                  {option.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{option.description}</p>
                <a
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cobalt-700 underline underline-offset-2"
                  href={`${SITE.contact.github}/issues/new?template=${option.template}`}
                >
                  Open het formulier <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>
        <section
          className="rounded-3xl border border-ink-100 bg-global-wash p-5 sm:p-6"
          aria-labelledby="veilig-melden"
        >
          <h2
            id="veilig-melden"
            className="flex items-center gap-2 font-display text-lg font-bold text-ink-950"
          >
            <ShieldCheck size={18} aria-hidden="true" /> Beveiliging en vertrouwelijke meldingen
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-600">
            Plaats kwetsbaarheden of vertrouwelijke informatie niet in een openbaar issue. Er is nog
            geen bevestigde privé-meldroute; lees de actuele toelichting in het beveiligingsbeleid.
          </p>
          <a
            className="mt-3 inline-block text-sm font-semibold text-cobalt-700 underline underline-offset-2"
            href={`${SITE.contact.github}/blob/main/SECURITY.md`}
          >
            Bekijk het beveiligingsbeleid
          </a>
        </section>
      </div>
    </>
  );
}
