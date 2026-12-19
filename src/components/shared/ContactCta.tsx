import { useState } from 'react';
import { ArrowRight, GitFork, MessageSquare } from 'lucide-react';
import { SITE } from '../../content/site';
import { EmailDialog } from './EmailDialog';

/**
 * Reusable "a correction or question?" block.
 * Uses a dialog + clipboard fallback instead of a mailto-only flow so webmail
 * users are not stranded, and nothing is posted to a server.
 */
export function ContactCta({
  title = 'Klopt er iets niet, of mist u iets?',
  body = 'Inhoudelijke correcties worden beoordeeld door de medische redactie. Reageer met de pagina en, indien mogelijk, een bron.',
  subject = `Feedback op ${SITE.name}`,
  page,
  issuePath,
}: {
  title?: string;
  body?: string;
  subject?: string;
  /** Human-readable page name, used in the prefilled issue title. */
  page?: string;
  /** Site path of this page, so the prefilled issue says where to look. */
  issuePath?: string;
}) {
  const [open, setOpen] = useState(false);

  // A prefilled GitHub issue, with no patient data in it: a clinician who spots a
  // wrong dose usually has a GitHub account but not the editorial mailbox. The
  // issue form asks for a source, which is exactly what a correction needs.
  const issueUrl =
    `${SITE.contact.github}/issues/new?template=medische-fout.yml` +
    `&title=${encodeURIComponent(`[inhoud] ${page ?? subject}`)}` +
    // The page the reader is actually on — a self-hosted copy reports its own
    // URL, so a correction points at the copy that has the error.
    `&location=${encodeURIComponent(issuePath ? `${SITE.url}${issuePath}` : '')}`;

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
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
          <button onClick={() => setOpen(true)} className="btn-outline btn-sm">
            Correctie melden <ArrowRight size={13} />
          </button>
          <a
            href={issueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost btn-sm"
            aria-label="Correctie als GitHub-issue melden (opent in een nieuw tabblad)"
          >
            <GitFork size={13} aria-hidden="true" /> Op GitHub
          </a>
        </div>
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
