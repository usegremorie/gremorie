// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Playground } from './playground';

import { APPEARANCE_EVENT, writeAppearance } from '@/lib/appearance';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

describe('Playground', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-accent');
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('renders the real Button from the contract defaults', () => {
    act(() => root.render(<Playground name="button" />));
    const stage = host.querySelector('[data-slot="playground-stage"]');
    const btn = stage?.querySelector('button[data-slot="button"]');
    expect(btn?.textContent).toBe('Button');
    expect(btn?.getAttribute('data-variant')).toBe('default');
  });

  it('shows the install command for the active edition', () => {
    // The code itself highlights asynchronously; the generator has its own
    // tests in @gremorie/contracts (usage.spec.ts).
    act(() => root.render(<Playground name="button" />));
    expect(host.textContent).toContain('npx gremorie add rx-button');
  });

  it('follows an appearance choice saved elsewhere', () => {
    act(() => root.render(<Playground name="button" />));
    const handled: string[] = [];
    window.addEventListener(APPEARANCE_EVENT, (e) =>
      handled.push((e as CustomEvent<{ accent: string }>).detail.accent),
    );
    act(() =>
      writeAppearance({
        accent: 'blue',
        seed: '',
        translucency: 'subtle',
        tonal: false,
        tall: false,
        saved: [],
      }),
    );
    expect(handled).toEqual(['blue']);
  });

  it('says so for a component without a playground', () => {
    act(() => root.render(<Playground name="nope" />));
    expect(host.textContent).toContain('No playground for nope');
  });
});
