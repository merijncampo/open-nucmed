/**
 * Reader preferences: theme, text size, relaxed spacing, motion and the privacy
 * shield.
 *
 * The AI Studio design had two of these in its header — a moon/sun toggle that
 * only applied `filter: grayscale()` and a shield that blurred the screen when a
 * tab lost focus. The first is not a theme (it is a filter over the whole page,
 * and it breaks every measured contrast), and the second is a privacy feature
 * that was never persisted. Both are here, done properly, plus the two settings a
 * medical reference actually needs: larger type and more line spacing.
 *
 * Two rules this module exists to enforce:
 *
 *  1. **The server and the first client render agree.** Everything starts at its
 *     default and is corrected in an effect that reads `localStorage` *and* the
 *     operating system preferences. A prerendered page therefore never claims to
 *     be dark before anything has run.
 *  2. **No flash of the wrong theme.** Themes other than the default are applied
 *     by a small bootstrap script in `index.html` before the first paint; this
 *     module then takes over and keeps the DOM in sync.
 *
 * The settings live in one `localStorage` key (`onm-preferences`) rather than five,
 * so a reader who resets the site resets all of them, and a corrupt entry cannot
 * half-apply.
 */
import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark' | 'auto';
export type TextSize = 'normal' | 'large' | 'xlarge';

export interface Preferences {
  theme: Theme;
  textSize: TextSize;
  relaxedSpacing: boolean;
  reduceMotion: boolean;
  /** Blur the main content when the tab or window loses focus. */
  privacyShield: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: 'auto',
  textSize: 'normal',
  relaxedSpacing: false,
  reduceMotion: false,
  privacyShield: false,
};

export const STORAGE_KEY = 'onm-preferences';
/** Tells the bootstrap in `index.html` that the stored choice was just applied. */
export const THEME_EVENT = 'onm-theme-change';

const listeners = new Set<() => void>();
let current: Preferences = DEFAULT_PREFERENCES;
let hydrated = false;

const emit = () => listeners.forEach((listener) => listener());

const isTheme = (value: unknown): value is Theme =>
  value === 'light' || value === 'dark' || value === 'auto';
const isSize = (value: unknown): value is TextSize =>
  value === 'normal' || value === 'large' || value === 'xlarge';

/** Read one value, falling back per field so an old or partial entry still loads. */
function sanitize(raw: unknown): Preferences {
  if (!raw || typeof raw !== 'object') return DEFAULT_PREFERENCES;
  const value = raw as Partial<Record<keyof Preferences, unknown>>;
  return {
    theme: isTheme(value.theme) ? value.theme : DEFAULT_PREFERENCES.theme,
    textSize: isSize(value.textSize) ? value.textSize : DEFAULT_PREFERENCES.textSize,
    relaxedSpacing:
      typeof value.relaxedSpacing === 'boolean'
        ? value.relaxedSpacing
        : DEFAULT_PREFERENCES.relaxedSpacing,
    reduceMotion:
      typeof value.reduceMotion === 'boolean'
        ? value.reduceMotion
        : DEFAULT_PREFERENCES.reduceMotion,
    privacyShield:
      typeof value.privacyShield === 'boolean'
        ? value.privacyShield
        : DEFAULT_PREFERENCES.privacyShield,
  };
}

const systemTheme = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-color-scheme: dark)').matches === true
    ? 'dark'
    : 'light';

/**
 * What the reader actually gets when they choose `auto`.
 *
 * `prefers-color-scheme` is the only honest answer: a site that decides it is
 * night because of the clock overrides a setting the reader already made.
 */
export const resolvedTheme = (theme: Theme = current.theme): 'light' | 'dark' =>
  theme === 'auto' ? (systemTheme() as 'light' | 'dark') : theme;

/** Write every preference to the root element. Pure DOM, so it is testable. */
export function applyPreferences(preferences: Preferences, root?: HTMLElement) {
  if (typeof document === 'undefined') return;
  const el = root ?? document.documentElement;
  const theme = resolvedTheme(preferences.theme);

  el.dataset.theme = theme;
  el.dataset.themeChoice = preferences.theme;
  el.dataset.textSize = preferences.textSize;
  el.dataset.spacing = preferences.relaxedSpacing ? 'relaxed' : 'normal';
  el.dataset.motion = preferences.reduceMotion ? 'reduced' : 'full';
  el.style.colorScheme = theme;
  // The browser colours its own chrome (address bar, form controls) from this.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#0b1220' : '#ffffff');
}

function persist(preferences: Preferences) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    /* storage can be unavailable (private mode); the session still works */
  }
}

export function getPreferences(): Preferences {
  return current;
}

export function setPreferences(patch: Partial<Preferences>) {
  current = sanitize({ ...current, ...patch });
  applyPreferences(current);
  persist(current);
  emit();
}

export function resetPreferences() {
  setPreferences(DEFAULT_PREFERENCES);
}

/**
 * Called once from the app shell. Reads storage, follows the OS while the reader
 * has not chosen a theme, and keeps every tab in sync via the `storage` event.
 */
export function initPreferences() {
  if (typeof window === 'undefined' || hydrated) return () => {};
  hydrated = true;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== null) current = sanitize(JSON.parse(raw));
  } catch {
    current = DEFAULT_PREFERENCES;
  }
  applyPreferences(current);
  emit();

  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    try {
      current = event.newValue ? sanitize(JSON.parse(event.newValue)) : DEFAULT_PREFERENCES;
    } catch {
      current = DEFAULT_PREFERENCES;
    }
    applyPreferences(current);
    emit();
  };

  const query = window.matchMedia?.('(prefers-color-scheme: dark)');
  const onSystemTheme = () => {
    if (current.theme !== 'auto') return;
    applyPreferences(current);
    emit();
  };

  window.addEventListener('storage', onStorage);
  query?.addEventListener('change', onSystemTheme);
  return () => {
    window.removeEventListener('storage', onStorage);
    query?.removeEventListener('change', onSystemTheme);
    hydrated = false;
  };
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The preferences as React state. Re-renders on every change, in every tab. */
export function usePreferences(): [Preferences, (patch: Partial<Preferences>) => void] {
  const value = useSyncExternalStore(subscribe, getPreferences, getPreferences);
  return [value, setPreferences];
}

/* ------------------------------------------------------------- compat shims */

/**
 * The two AI Studio preferences, under the names the old design used.
 *
 * `highContrast` used to be a `grayscale(1.25)` filter over the document. That is
 * not a contrast mode — it removes the colour distinction between the accent and
 * the text and leaves every contrast ratio where it was. What those readers
 * actually needed is now a persisted *text size* and a dark theme that hits AA by
 * design, so the old toggle is mapped onto the first: `on` means "large type".
 */
export const getHighContrastPreference = () => current.textSize !== 'normal';
export const saveHighContrastPreference = (enabled: boolean) =>
  setPreferences({ textSize: enabled ? 'large' : 'normal' });

export const getPrivacyShieldPreference = () => current.privacyShield;
export const savePrivacyShieldPreference = (enabled: boolean) =>
  setPreferences({ privacyShield: enabled });
