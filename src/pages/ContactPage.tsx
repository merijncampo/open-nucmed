import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  GitFork,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { Alert } from '../components/ui/Feedback';
import { SITE } from '../content/site';
import { useSeo } from '../lib/seo';
import { cn } from '../lib/utils';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type Errors = Partial<Record<keyof FormState, string>>;

const SUBJECTS = [
  'Correctie op medische inhoud',
  'Suggestie of nieuwe module',
  'Vertaling / lokalisatie',
  'Technische vraag',
  'Samenwerking of onderzoek',
  'Overig',
];

export function ContactPage() {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    subject: SUBJECTS[0],
    message: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle');

  useSeo({
    title: 'Contact & feedback',
    description:
      'Neem contact op met de redactie: correcties op medische inhoud, suggesties, vertalingen en technische vragen.',
    path: '/contact',
  });

  const validate = (): boolean => {
    const next: Errors = {};
    if (form.name.trim().length < 2) next.name = 'Vul uw naam in (minimaal 2 tekens).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email))
      next.email = 'Vul een geldig e-mailadres in.';
    if (form.message.trim().length < 20) next.message = 'Beschrijf uw vraag in minimaal 20 tekens.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('sending');
    // Static site: no backend. We simulate the request and hand off to e-mail.
    window.setTimeout(() => {
      setStatus('sent');
      const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
      const subject = encodeURIComponent(`[${SITE.name}] ${form.subject}`);
      window.location.href = `mailto:${SITE.contact.email}?subject=${subject}&body=${body}`;
    }, 900);
  };

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Feedback maakt"
        accent="dit platform beter"
        breadcrumbs={[{ label: 'Contact' }]}
        description="Een correctie, een gemiste module, een vertaling of een technische vraag: we horen het graag. Medische redactie en engineers lezen mee."
        meta={
          <>
            <span className="chip-jade">
              <ShieldCheck size={11} /> redactioneel proces
            </span>
            <span className="chip">open source</span>
          </>
        }
      />

      <div className="wrap py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-start">
          <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-plate sm:p-8">
            {status === 'sent' ? (
              <div className="py-10 text-center" role="status">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-jade-50 text-jade-700">
                  <CheckCircle2 size={26} />
                </div>
                <h2 className="mt-5 text-xl font-display font-extrabold text-ink-950 tracking-tight">
                  Uw bericht is klaargezet
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-500">
                  Uw e-mailprogramma opent met het bericht. Verstuur het daar om het bij ons te
                  laten aankomen. Geen e-mailprogramma? Mail ons direct op{' '}
                  <a className="text-cobalt-700 underline" href={`mailto:${SITE.contact.email}`}>
                    {SITE.contact.email}
                  </a>
                  .
                </p>
                <button
                  onClick={() => {
                    setStatus('idle');
                    setForm({ name: '', email: '', subject: SUBJECTS[0], message: '' });
                  }}
                  className="btn-outline mt-6"
                >
                  Nieuw bericht
                </button>
              </div>
            ) : (
              <form onSubmit={submit} noValidate>
                <h2 className="text-lg font-display font-extrabold text-ink-950 tracking-tight">
                  Stuur een bericht
                </h2>
                <p className="mt-1 text-xs text-ink-500">
                  Velden met een <span aria-hidden="true">*</span> zijn verplicht.
                </p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="field-label">
                      Naam <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="name"
                      value={form.name}
                      onChange={(e) => update('name', e.target.value)}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      className={cn('field', errors.name && 'field-error')}
                      placeholder="Voor- en achternaam"
                    />
                    {errors.name && (
                      <p id="name-error" className="mt-1 text-xs text-ember-700">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="field-label">
                      E-mail <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      className={cn('field', errors.email && 'field-error')}
                      placeholder="naam@voorbeeld.nl"
                    />
                    {errors.email && (
                      <p id="email-error" className="mt-1 text-xs text-ember-700">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <label htmlFor="subject" className="field-label">
                    Onderwerp
                  </label>
                  <select
                    id="subject"
                    value={form.subject}
                    onChange={(e) => update('subject', e.target.value)}
                    className="field"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="mt-4">
                  <label htmlFor="message" className="field-label">
                    Bericht <span aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="message"
                    rows={6}
                    value={form.message}
                    onChange={(e) => update('message', e.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'message-error' : 'message-help'}
                    className={cn('field resize-y', errors.message && 'field-error')}
                    placeholder="Beschrijf uw vraag of suggestie. Bij een inhoudelijke correctie: graag de pagina en de bron."
                  />
                  <div className="mt-1 flex items-start justify-between gap-4">
                    {errors.message ? (
                      <p id="message-error" className="text-xs text-ember-700">
                        {errors.message}
                      </p>
                    ) : (
                      <p id="message-help" className="text-xs text-ink-400">
                        Deel geen medische persoonsgegevens in dit formulier.
                      </p>
                    )}
                    <span className="shrink-0 font-mono text-2xs text-ink-350">
                      {form.message.length}/2000
                    </span>
                  </div>
                </div>

                <button type="submit" disabled={status === 'sending'} className="btn-primary mt-6">
                  {status === 'sending' ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Versturen…
                    </>
                  ) : (
                    <>
                      Bericht versturen <Send size={14} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <aside className="space-y-4">
            <Alert tone="warning" title="Geen medische vragen">
              Stel geen vragen over uw eigen onderzoek of uitslag via dit formulier. Neem daarvoor
              contact op met uw behandelend arts of de afdeling nucleaire geneeskunde.
            </Alert>

            <div className="rounded-3xl border border-ink-100 bg-white p-5">
              <h2 className="label-micro">Direct</h2>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href={`mailto:${SITE.contact.email}`}
                    className="flex items-center gap-3 rounded-lg px-2 py-2 text-xs text-ink-700 hover:bg-global-wash"
                  >
                    <Mail size={15} className="text-ink-400" /> {SITE.contact.email}
                  </a>
                </li>
                <li>
                  <a
                    href={SITE.contact.github}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex items-center gap-3 rounded-lg px-2 py-2 text-xs text-ink-700 hover:bg-global-wash"
                  >
                    <GitFork size={15} className="text-ink-400" /> GitHub-issues
                  </a>
                </li>
                <li>
                  <div className="flex items-start gap-3 rounded-lg px-2 py-2 text-xs text-ink-700">
                    <MessageSquare size={15} className="mt-0.5 text-ink-400" />
                    <span>
                      Inhoudelijke correcties worden binnen 5 werkdagen beoordeeld door de medische
                      redactie.
                    </span>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-ink-100 bg-white p-5">
              <h2 className="text-sm font-display font-extrabold text-ink-900 tracking-tight">
                Zo werkt onze redactie
              </h2>
              <ol className="mt-3 space-y-2 text-xs text-ink-500">
                {[
                  'Uw melding wordt geregistreerd en getrieerd.',
                  'Een inhoudsdeskundige beoordeelt de medische juistheid.',
                  'Wijzigingen worden gepubliceerd met datum en toelichting.',
                ].map((step, i) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-global-wash font-mono text-3xs text-ink-500">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="flex items-start gap-2 rounded-2xl border border-ink-100 bg-global-wash/60 p-4 text-2xs leading-relaxed text-ink-500">
              <AlertTriangle size={14} className="mt-0.5 shrink-0 text-sand-600" />
              Dit formulier verstuurt geen gegevens naar een server: het opent uw eigen
              e-mailprogramma. Zo blijven er geen persoonsgegevens op deze site achter.
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
