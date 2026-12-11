import { Copy, ExternalLink, Mail } from 'lucide-react';
import { Dialog } from '../ui/Overlay';
import { Alert } from '../ui/Feedback';
import { Button } from '../ui/Button';
import { SITE } from '../../content/site';
import { useCopy } from '../../lib/hooks';

/**
 * Static-site friendly contact hand-off: no backend, no stored personal data.
 * Offers a mailto link plus a copy-to-clipboard fallback for webmail users.
 */
export function EmailDialog({
  open,
  onClose,
  subject = `Vraag via ${SITE.name}`,
  intro,
}: {
  open: boolean;
  onClose: () => void;
  subject?: string;
  intro?: string;
}) {
  const { copied, copy } = useCopy();
  const mailto = `mailto:${SITE.contact.email}?subject=${encodeURIComponent(subject)}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Contact opnemen"
      description="Kies hoe u ons wilt bereiken."
      size="sm"
    >
      <div className="space-y-4">
        {intro && <p className="text-sm leading-relaxed text-ink-600">{intro}</p>}

        <div className="rounded-2xl border border-ink-100 bg-white p-4">
          <p className="font-mono text-2xs uppercase tracking-[0.14em] text-ink-400">E-mailadres</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <a
              href={mailto}
              className="break-all text-base font-semibold text-cobalt-700 underline decoration-cobalt-300 underline-offset-4 hover:decoration-cobalt-600"
            >
              {SITE.contact.email}
            </a>
            <Button
              variant="quiet"
              size="sm"
              onClick={() => copy(SITE.contact.email)}
              iconLeft={<Copy size={13} />}
              aria-live="polite"
            >
              {copied ? 'Gekopieerd' : 'Kopiëren'}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <a href={mailto} className="btn-primary btn-lg flex-1">
            <Mail size={15} /> E-mail openen
          </a>
          <a
            href={SITE.contact.github}
            target="_blank"
            rel="noreferrer noopener"
            className="btn-outline btn-lg flex-1"
          >
            <ExternalLink size={15} /> GitHub-issue
          </a>
        </div>

        <Alert tone="warning" title="Geen medische vragen">
          Stel via dit kanaal geen vragen over uw eigen onderzoek of uitslag. Neem daarvoor contact
          op met uw behandelend arts of de afdeling nucleaire geneeskunde.
        </Alert>
      </div>
    </Dialog>
  );
}
