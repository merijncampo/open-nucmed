import { ExternalLink } from 'lucide-react';
import { Dialog } from '../ui/Overlay';
import { Alert } from '../ui/Feedback';
import { SITE } from '../../content/site';

/** A public GitHub issue hand-off: never submit user-entered data automatically. */
export function EmailDialog({
  open,
  onClose,
  intro,
}: {
  open: boolean;
  onClose: () => void;
  subject?: string;
  intro?: string;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Een melding doen"
      description="Kies een formulier op GitHub."
      size="sm"
    >
      <div className="space-y-4">
        {intro && <p className="text-sm leading-relaxed text-ink-600">{intro}</p>}
        <p className="text-sm leading-relaxed text-ink-600">
          GitHub-issues zijn openbaar en vereisen een account. Er is nog geen bevestigd e-mailadres
          voor dit project. Deel geen patiëntgegevens of andere persoonlijke informatie.
        </p>
        <a
          href={`${SITE.contact.github}/issues/new/choose`}
          target="_blank"
          rel="noreferrer noopener"
          className="btn-primary btn-lg"
        >
          <ExternalLink size={15} aria-hidden="true" /> Kies een GitHub-formulier
        </a>
        <Alert tone="warning" title="Geen persoonlijke medische vragen">
          Neem voor vragen over uw onderzoek of uitslag contact op met uw eigen behandelaar of
          afdeling.
        </Alert>
      </div>
    </Dialog>
  );
}
