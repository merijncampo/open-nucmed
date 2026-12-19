// @vitest-environment jsdom
import { StrictMode, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePersistentState } from '../src/lib/hooks';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let container: HTMLDivElement;
let root: Root;

function Counter({ storageKey }: { storageKey: string }) {
  const [value, setValue] = usePersistentState(storageKey, 0);
  return <button onClick={() => setValue((current) => current + 1)}>{value}</button>;
}

async function render(storageKey: string) {
  await act(async () => {
    root.render(
      <StrictMode>
        <Counter storageKey={storageKey} />
      </StrictMode>
    );
  });
}

beforeEach(() => {
  localStorage.clear();
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe('usePersistentState', () => {
  it('restores a saved value without overwriting it during StrictMode hydration', async () => {
    localStorage.setItem('counter', '7');
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    await render('counter');
    expect(container.textContent).toBe('7');
    expect(localStorage.getItem('counter')).toBe('7');
    expect(writes.mock.calls).not.toContainEqual(['counter', '0']);
  });

  it('persists updates made through a functional setter', async () => {
    await render('counter');
    await act(async () => container.querySelector('button')!.click());
    expect(container.textContent).toBe('1');
    expect(localStorage.getItem('counter')).toBe('1');
  });

  it('reads a changed key without writing the previous key value into it', async () => {
    localStorage.setItem('first', '7');
    localStorage.setItem('second', '13');
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    await render('first');
    await render('second');
    expect(container.textContent).toBe('13');
    expect(localStorage.getItem('first')).toBe('7');
    expect(localStorage.getItem('second')).toBe('13');
    expect(writes.mock.calls).not.toContainEqual(['second', '7']);
  });

  it('falls back safely when stored JSON is invalid', async () => {
    localStorage.setItem('counter', 'not-json');
    await render('counter');
    expect(container.textContent).toBe('0');
    expect(localStorage.getItem('counter')).toBe('0');
  });

  it('still works in memory when storage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    await render('counter');
    await act(async () => container.querySelector('button')!.click());
    expect(container.textContent).toBe('1');
  });
});
