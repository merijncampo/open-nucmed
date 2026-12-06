import { useState } from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { EmailDialog } from './EmailDialog';

/**
 * Reusable "a correction or question?" block.
 * Uses a dialog + clipboard fallback instead of a mailto-only flow so webmail
 * users are not stranded, and nothing is posted to a server.
 */
export function ContactCta({
  title = 'Klopt er iets niet, of mist u iets?',
  body = 'Inhoudelijke correcties worden beoordeeld door de medische redactie. Reageer met de pagina en, indien mogelijk, een bron.',
  subject = 'Feedback op OpenNucMed',
}: {
  title?: string;
  body?: string;
  subject?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-ink-100 bg-white/70 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-global-wash text-ink-600">
            <MessageSquare size={16} />
          </span>
          <div className="max-w-xl">
            <p className="text-base font-semibold text-ink-950">{title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{body}</p>
          </div>
        </div>
        <button onClick={() => setOpen(true)} className="btn-outline btn-sm">
          Correctie melden <ArrowRight size={13} />
        </button>
      </div>

      <EmailDialog
        open={open}
        onClose={() => setOpen(false)}
        subject={subject}
        intro="Beschrijf kort wat er niet klopt of ontbreekt. Vermeld de pagina of het onderwerp, zodat onze redactie het snel kan vinden."
      />
    </>
  );
}
