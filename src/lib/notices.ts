import { useSyncExternalStore } from 'react';

/**
 * Tiny UI-notice store (toast channel) built on `useSyncExternalStore`,
 * so it needs no state library and is SSR-safe (the server snapshot is empty).
 */
export interface Notice {
  id: number;
  message: string;
  tone: 'success' | 'info';
}

let nextId = 1;
let items: Notice[] = [];
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

export function pushNotice(message: string, tone: Notice['tone'] = 'success') {
  const id = nextId++;
  items = [...items, { id, message, tone }];
  emit();
  // Cap the stack so rapid-fire notices cannot fill the viewport.
  if (items.length > 3) items = items.slice(-3);
  window.setTimeout(() => dismissNotice(id), 2800);
}

export function dismissNotice(id: number) {
  items = items.filter((notice) => notice.id !== id);
  emit();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = () => items;
const EMPTY: Notice[] = [];
const getServerSnapshot = () => EMPTY;

/** Subscribe to the live notice list from a component. */
export const useNotices = () => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
