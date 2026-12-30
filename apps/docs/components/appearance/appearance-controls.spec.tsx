// @vitest-environment jsdom
import { TooltipProvider } from '@gremorie/rx-overlays';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AppearanceControls } from './appearance-controls';

import { APPEARANCE_KEY } from '@/lib/appearance';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let mobile = false;

function mockMedia() {
  window.matchMedia = ((query: string) => ({
    matches: query.startsWith('(max-width') ? mobile : false,
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

const button = (label: string) =>
  document.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

describe('AppearanceControls', () => {
  let host: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mobile = false;
    mockMedia();
    localStorage.clear();
    for (const a of [
      'data-accent',
      'data-translucency',
      'data-tonal',
      'data-control-height',
    ]) {
      document.documentElement.removeAttribute(a);
    }
    document.documentElement.style.removeProperty('--seed');
    // jsdom has no pointer capture; vaul calls it on a press in the drawer.
    Element.prototype.setPointerCapture = () => undefined;
    Element.prototype.releasePointerCapture = () => undefined;
    // jsdom has no canvas.
    HTMLCanvasElement.prototype.getContext = () => null;
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = '';
  });

  const render = (lang = 'en') =>
    act(() =>
      root.render(
        <TooltipProvider>
          <AppearanceControls lang={lang} />
        </TooltipProvider>,
      ),
    );

  const openPanel = () => act(() => button('Appearance')!.click());
  const openColor = () => {
    openPanel();
    act(() => pill('Color')!.click());
  };
  const pill = (name: string) =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="appearance-settings"] > button, [data-slot="appearance-settings"] > label',
      ),
    ].find((el) => el.textContent?.includes(name));
  const translucencyRadios = () =>
    document.querySelectorAll<HTMLButtonElement>(
      '[data-slot="appearance-translucency"] [role="radio"]',
    );

  it('puts one icon button in the top bar, named for screen readers', () => {
    render();
    const b = button('Appearance');
    expect(b).not.toBeNull();
    expect(b!.textContent?.trim()).toBe('');
    // The old separate buttons are gone.
    for (const label of ['Accent color', 'Translucency', 'Tonal'])
      expect(button(label), label).toBeNull();
  });

  it('speaks Portuguese on the pt site', () => {
    render('pt');
    act(() => button('Aparência')!.click());
    expect(button('Fechar')).not.toBeNull();
    expect(pill('Cor')).toBeDefined();
    expect(pill('Modo')).toBeDefined();
  });

  it('opens a bottom panel that leaves the page undimmed, on desktop and phone', () => {
    for (const phone of [false, true]) {
      mobile = phone;
      mockMedia();
      render();
      openPanel();
      const panel = document.querySelector('[data-slot="appearance-panel"]');
      expect(panel, `phone=${phone}`).not.toBeNull();
      expect(panel!.getAttribute('data-vaul-drawer-direction')).toBe('bottom');
      expect(document.querySelector('[data-slot="drawer-overlay"]')).toBeNull();
      act(() => button('Close')!.click());
    }
  });

  it('closes on a click outside the panel, not on one inside it', () => {
    render();
    openPanel();
    const panel = () =>
      document.querySelector('[data-slot="appearance-panel"]');
    const click = (el: Element) =>
      act(() => {
        el.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      });
    click(translucencyRadios()[0]!);
    expect(panel()).not.toBeNull();
    click(host);
    expect(panel()).toBeNull();
  });

  it('shows the translucency options as cards with a scene each', () => {
    render();
    openPanel();
    const options = translucencyRadios();
    expect(options).toHaveLength(3);
    for (const o of options) expect(o.querySelector('svg')).not.toBeNull();
    act(() => options[2]!.click());
    expect(document.documentElement.getAttribute('data-translucency')).toBe(
      'immersive',
    );
    expect(options[2]!.getAttribute('aria-checked')).toBe('true');
  });

  it('lists the DS colours first, with the saved colours, above the sliders', () => {
    render();
    openColor();
    const presets = document.querySelector(
      '[data-slot="appearance-swatches"] [role="radiogroup"]',
    )!;
    const saved = document.querySelector(
      '[data-slot="color-picker-saved-colors"]',
    )!;
    const hue = document.querySelector('[role="slider"][aria-label="Hue"]')!;
    expect(presets.parentElement).toBe(saved.parentElement);
    expect(
      presets.compareDocumentPosition(hue) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('offers the picker fields and format, with no colour map', () => {
    render();
    openColor();
    expect(
      document.querySelector('[data-slot="color-picker-channel-fields"]'),
    ).not.toBeNull();
    expect(
      document.querySelector('[data-slot="color-picker-format-select"]'),
    ).not.toBeNull();
    for (const slot of ['area', 'wheel', 'grid'])
      expect(
        document.querySelector(`[data-slot="color-picker-${slot}"]`),
        slot,
      ).toBeNull();
    expect(
      document.querySelector('[role="slider"][aria-label="Alpha"]'),
    ).toBeNull();
  });

  it('picks an accent from a radio group, saves it and names it on the pill', () => {
    render();
    openColor();
    const radios = document.querySelectorAll(
      '[data-slot="appearance-swatches"] [role="radio"]',
    );
    expect(radios).toHaveLength(8);
    const violet = document.querySelector<HTMLButtonElement>(
      '[role="radio"][aria-label="Violet"]',
    )!;
    act(() => violet.click());
    expect(document.documentElement.getAttribute('data-accent')).toBe('violet');
    expect(violet.getAttribute('aria-checked')).toBe('true');
    const saved = JSON.parse(localStorage.getItem(APPEARANCE_KEY)!) as {
      accent: string;
    };
    expect(saved.accent).toBe('violet');
    expect(pill('Color')!.textContent).toContain('Violet');
  });

  it('picks a custom colour with the hue slider', () => {
    render();
    openColor();
    const hue = document.querySelector<HTMLElement>(
      '[role="slider"][aria-label="Hue"]',
    )!;
    act(() => {
      hue.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
      );
    });
    const root = document.documentElement;
    expect(root.getAttribute('data-accent')).toBe('custom');
    expect(root.style.getPropertyValue('--seed')).toMatch(
      /^oklch\(0\.64 [\d.]+ 359\)$/,
    );
    expect(pill('Color')!.textContent).toContain('Custom');
  });

  it('makes the controls 36px tall and goes back to 32px', () => {
    const root = document.documentElement;
    render();
    openPanel();
    const sw =
      pill('Taller controls')!.querySelector<HTMLButtonElement>(
        '[role="switch"]',
      )!;
    act(() => sw.click());
    expect(root.getAttribute('data-control-height')).toBe('36');
    act(() => sw.click());
    expect(root.getAttribute('data-control-height')).toBeNull();
  });

  it('keeps tonal off and says why while the accent is neutral', () => {
    render();
    openPanel();
    const tonal = pill('Tonal')!;
    const sw = tonal.querySelector<HTMLButtonElement>('[role="switch"]')!;
    expect(sw.disabled).toBe(true);
    expect(tonal.textContent).toContain('Needs a color');
  });

  it('turns tonal on once there is a colour', () => {
    localStorage.setItem(
      APPEARANCE_KEY,
      JSON.stringify({
        accent: 'blue',
        seed: '',
        translucency: 'subtle',
        tonal: false,
        saved: [],
      }),
    );
    render();
    openPanel();
    const sw =
      pill('Tonal')!.querySelector<HTMLButtonElement>('[role="switch"]')!;
    expect(sw.disabled).toBe(false);
    act(() => sw.click());
    expect(sw.getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.getAttribute('data-tonal')).toBe('on');
  });

  it('restores the defaults and keeps the saved colours', () => {
    localStorage.setItem(
      APPEARANCE_KEY,
      JSON.stringify({
        accent: 'blue',
        seed: '',
        translucency: 'solid',
        tonal: true,
        saved: ['#ff0000'],
      }),
    );
    render();
    openPanel();
    const reset = [...document.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Restore defaults',
    )!;
    expect(reset.disabled).toBe(false);
    act(() => reset.click());
    const root = document.documentElement;
    expect(root.getAttribute('data-accent')).toBeNull();
    expect(root.getAttribute('data-translucency')).toBeNull();
    expect(root.getAttribute('data-tonal')).toBeNull();
    const stored = JSON.parse(localStorage.getItem(APPEARANCE_KEY)!) as {
      saved: string[];
    };
    expect(stored.saved).toEqual(['#ff0000']);
  });
});
