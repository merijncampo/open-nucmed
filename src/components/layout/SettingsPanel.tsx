import { useId } from 'react';
import { Link } from 'react-router-dom';
import {
  Contrast,
  Eye,
  Keyboard,
  Laptop,
  Moon,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Type,
} from 'lucide-react';
import { Dialog } from '../ui/Overlay';
import { cn } from '../../lib/utils';
import {
  type Preferences,
  type TextSize,
  type Theme,
  usePreferences,
  DEFAULT_PREFERENCES,
} from '../../lib/preferences';
import { pushNotice } from '../../lib/notices';

/**
 * Instellingen — the panel behind the sliders icon in the header.
 *
 * The AI Studio design had two switches in the header (contrast and "PrivacyShield"),
 * applied globally and never persisted. This is that idea taken seriously: five
 * real settings, every one of them persisted, and every one of them with a visible
 * effect on the *page you are reading* rather than a promise.
 *
 * Why these five:
 *
 *  - **Thema** — light, dark or follow the OS. `auto` is the default because a
 *    reader who has set their machine to dark has already answered the question.
 *  - **Tekstgrootte** — three steps, scaled through `--type-scale`. Not a zoom:
 *    the layout keeps its grid, so nothing clips and the hero stays inside a 390 px
 *    screen at the largest step.
 *  - **Regelafstand** — for readers who lose their place in a long paragraph, which
 *    on a medical reference is most of them.
 *  - **Beweging** — stops the entrance animations and the scroll-driven
 *    biodistribution without needing an OS-level setting.
 *  - **PrivacyShield** — blurs the page when the tab loses focus, as the design's
 *    shield did, but stored and honoured on every page.
 *
 * The panel previews its own changes: the sample text below the size control is
 * set in the chosen scale, so choosing "groter" shows the result before closing.
 */
export function SettingsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [preferences, set] = usePreferences();
  const titleId = useId();

  const isDefault = (Object.keys(DEFAULT_PREFERENCES) as Array<keyof Preferences>).every(
    (key) => preferences[key] === DEFAULT_PREFERENCES[key]
  );

  return (
    <Dialog open={open} onClose={onClose} title="Instellingen" size="md" hideHeader>
      <div className="max-h-[80vh] overflow-y-auto">
        <header className="flex items-start justify-between gap-4 border-b border-ink-100 px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-jade-50 text-jade-700">
              <SlidersHorizontal size={17} aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="font-display text-lg font-extrabold text-ink-950 tracking-tight"
              >
                Instellingen
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-500">
                Bewaard op dit apparaat. Geen account, geen server, geen tracking.
              </p>
            </div>
          </div>
        </header>

        <div className="divide-y divide-ink-100">
          <Group
            icon={<Contrast size={15} aria-hidden="true" />}
            title="Thema"
            hint="Auto volgt de instelling van uw systeem."
          >
            <Segmented<Theme>
              label="Thema"
              value={preferences.theme}
              onChange={(theme) => set({ theme })}
              options={[
                { value: 'light', label: 'Licht', icon: <Sun size={14} aria-hidden="true" /> },
                { value: 'dark', label: 'Donker', icon: <Moon size={14} aria-hidden="true" /> },
                { value: 'auto', label: 'Auto', icon: <Laptop size={14} aria-hidden="true" /> },
              ]}
            />
          </Group>

          <Group
            icon={<Type size={15} aria-hidden="true" />}
            title="Tekstgrootte"
            hint="Vergroot tekst op de pagina. U kunt ook de zoomfunctie van uw browser gebruiken."
          >
            <Segmented<TextSize>
              label="Tekstgrootte"
              value={preferences.textSize}
              onChange={(textSize) => set({ textSize })}
              options={[
                { value: 'normal', label: 'Normaal' },
                { value: 'large', label: 'Groot' },
                { value: 'xlarge', label: 'Groter' },
              ]}
            />
            <p className="mt-3 rounded-xl border border-ink-100 bg-global-wash px-3.5 py-3 text-sm text-ink-700">
              Zo leest een alinea op deze grootte. De regelafstand groeit mee, zodat een lange
              uitleg over een onderzoek leesbaar blijft.
            </p>
          </Group>

          <Group
            icon={<Eye size={15} aria-hidden="true" />}
            title="Leescomfort"
            hint="Voor lange pagina’s en gedeelde werkplekken."
          >
            <div className="space-y-2">
              <Switch
                label="Ruimere regelafstand"
                description="Meer lucht tussen de regels, zonder de letters te vergroten."
                checked={preferences.relaxedSpacing}
                onChange={(relaxedSpacing) => set({ relaxedSpacing })}
              />
              <Switch
                label="Beweging beperken"
                description="Zet de inkom-animaties en de scrollgestuurde biodistributie stil."
                checked={preferences.reduceMotion}
                onChange={(reduceMotion) => set({ reduceMotion })}
              />
            </div>
          </Group>

          <Group
            icon={<ShieldCheck size={15} aria-hidden="true" />}
            title="Privacy"
            hint="De pagina blijft lokaal; dit schermt hem af als u wegkijkt."
          >
            <Switch
              label="PrivacyShield"
              description="Vervaagt de inhoud zodra dit tabblad naar de achtergrond gaat — handig op een gedeelde balie of in een spreekkamer."
              checked={preferences.privacyShield}
              onChange={(privacyShield) => set({ privacyShield })}
            />
            <p className="mt-2 text-xs leading-relaxed text-ink-500">
              Wat er wordt opgeslagen staat in{' '}
              <Link
                to="/privacy"
                className="font-semibold text-jade-700 underline underline-offset-2"
              >
                privacy
              </Link>{' '}
              en op de{' '}
              <Link
                to="/beveiliging"
                className="font-semibold text-jade-700 underline underline-offset-2"
              >
                beveiligingspagina
              </Link>
              .
            </p>
          </Group>

          <Group
            icon={<Keyboard size={15} aria-hidden="true" />}
            title="Sneltoetsen"
            hint="Alles is ook met de muis te doen."
          >
            <dl className="grid gap-1.5 text-xs sm:grid-cols-2">
              {[
                ['Zoeken', '⌘ of Ctrl + K'],
                ['Deze instellingen', 'Shift + ?'],
                ['Sluiten', 'Esc'],
                ['Naar de inhoud', 'Tab, dan Enter'],
              ].map(([label, keys]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-2 rounded-lg bg-global-wash px-2.5 py-1.5"
                >
                  <dt className="text-ink-600">{label}</dt>
                  <dd className="font-mono text-2xs text-ink-500">{keys}</dd>
                </div>
              ))}
            </dl>
          </Group>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-ink-100 bg-global-wash/50 px-5 py-3 sm:px-6">
          <button
            type="button"
            disabled={isDefault}
            onClick={() => {
              set(DEFAULT_PREFERENCES);
              pushNotice('Instellingen teruggezet', 'info');
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-ink-500 transition-colors hover:bg-global-mist hover:text-ink-900 disabled:pointer-events-none disabled:opacity-40"
          >
            <RotateCcw size={13} aria-hidden="true" /> Terugzetten
          </button>
          <button type="button" onClick={onClose} className="btn-primary btn-sm">
            Klaar
          </button>
        </footer>
      </div>
    </Dialog>
  );
}

function Group({
  icon,
  title,
  hint,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="px-5 py-4 sm:px-6">
      <div className="mb-3 flex items-baseline gap-2">
        <span className="text-jade-700">{icon}</span>
        <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.14em] text-ink-700">
          {title}
        </h3>
      </div>
      {hint && <p className="mb-3 text-xs leading-relaxed text-ink-500">{hint}</p>}
      {children}
    </section>
  );
}

/** A radio group that looks like the design's pill row. */
function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; icon?: React.ReactNode }>;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex gap-1 rounded-xl border border-ink-150 bg-global-wash p-1"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors',
              active
                ? 'bg-white text-ink-950 shadow-plate'
                : 'text-ink-500 hover:bg-white/60 hover:text-ink-800'
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Switch({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-ink-100 bg-white px-3.5 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="block text-xs font-semibold text-ink-900">
          {label}
        </label>
        <p id={`${id}-hint`} className="mt-0.5 text-xs leading-relaxed text-ink-500">
          {description}
        </p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-describedby={`${id}-hint`}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition-colors duration-200',
          checked ? 'border-jade-700 bg-jade-700' : 'border-ink-200 bg-global-mist'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-[1.125rem] w-[1.125rem] rounded-full bg-white shadow-sm transition-transform duration-200 ease-swift',
            checked ? 'translate-x-[1.3rem]' : 'translate-x-0.5'
          )}
        />
      </button>
    </div>
  );
}
