// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerChannelFields,
  ColorPickerChannelSlider,
  ColorPickerCloseTrigger,
  ColorPickerContent,
  ColorPickerFormatSelect,
  ColorPickerGrid,
  ColorPickerSaveTrigger,
  ColorPickerValueText,
  ColorPickerWheel,
  type ColorPickerProps,
} from './color-picker';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  // jsdom lacks what the DS Select listbox calls.
  Element.prototype.scrollIntoView = () => undefined;
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => undefined;
  // jsdom has no canvas; the OKLCH area paints nothing.
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as unknown as HTMLCanvasElement['getContext'];
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
});

const q = <T extends Element>(sel: string) =>
  document.querySelector<T>(sel) as T;
const all = (sel: string) => [...document.querySelectorAll(sel)];
const slider = (name: string) =>
  q<HTMLElement>(`[role="slider"][aria-label="${name}"]`);
const key = (el: Element, k: string, init: KeyboardEventInit = {}) =>
  act(() => {
    el.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, ...init }),
    );
  });
const valueText = () => q('[data-slot="color-picker-value-text"]').textContent;
const show = (ui: React.ReactNode) => act(() => root.render(ui));

function Inline({
  children,
  ...props
}: ColorPickerProps & { children: React.ReactNode }) {
  return (
    <ColorPicker inline defaultValue="#3366cc" defaultFormat="hex" {...props}>
      <ColorPickerContent>
        {children}
        <ColorPickerValueText />
      </ColorPickerContent>
    </ColorPicker>
  );
}

describe('ColorPicker in HSV space (the default)', () => {
  it('draws the area as saturation by brightness', () => {
    show(
      <Inline>
        <ColorPickerArea />
      </Inline>,
    );
    const area = q('[data-slot="color-picker-area"]');
    expect(area.getAttribute('data-space')).toBe('hsv');
    const thumb = slider('Color');
    // #3366cc: saturation 75%, brightness 80%.
    expect(thumb.getAttribute('aria-valuetext')).toBe(
      'Saturation 75%, Brightness 80%',
    );
    expect(parseFloat(thumb.style.left)).toBeCloseTo(75, 2);
    expect(parseFloat(thumb.style.top)).toBeCloseTo(20, 2);
  });

  it('steps saturation and brightness from the keyboard', () => {
    show(
      <Inline>
        <ColorPickerArea />
      </Inline>,
    );
    key(slider('Color'), 'ArrowRight', { shiftKey: true });
    expect(slider('Color').getAttribute('aria-valuetext')).toBe(
      'Saturation 85%, Brightness 80%',
    );
    key(slider('Color'), 'End');
    expect(valueText()).toBe('#0044cc');
  });

  it('keeps the hue when the colour goes black and comes back', () => {
    show(
      <Inline>
        <ColorPickerArea />
        <ColorPickerChannelSlider channel="hue" />
      </Inline>,
    );
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('220');
    for (let i = 0; i < 9; i++) key(slider('Color'), 'PageDown');
    expect(valueText()).toBe('#000000');
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('220');
    key(slider('Color'), 'PageUp');
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('220');
    expect(valueText()).not.toBe('#1a1a1a');
  });

  it('uses the HSV hue on the hue slider', () => {
    show(
      <Inline>
        <ColorPickerChannelSlider channel="hue" />
      </Inline>,
    );
    key(slider('Hue'), 'ArrowLeft', { shiftKey: true });
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('210');
    expect(slider('Hue').getAttribute('aria-valuetext')).toBe(
      'Hue 210 degrees',
    );
  });

  it('keeps the OKLCH area when asked', () => {
    show(
      <Inline space="oklch">
        <ColorPickerArea />
      </Inline>,
    );
    expect(
      q('[data-slot="color-picker-area"]').getAttribute('data-space'),
    ).toBe('oklch');
  });
});

describe('ColorPickerWheel', () => {
  it('ring: spins the hue and holds the square inside', () => {
    show(
      <Inline>
        <ColorPickerWheel />
      </Inline>,
    );
    expect(
      q('[data-slot="color-picker-wheel"] [data-slot="color-picker-area"]'),
    ).not.toBeNull();
    const ring = slider('Hue');
    expect(ring.getAttribute('aria-valuenow')).toBe('220');
    key(ring, 'ArrowRight', { shiftKey: true });
    expect(ring.getAttribute('aria-valuenow')).toBe('230');
    key(ring, 'ArrowLeft');
    expect(ring.getAttribute('aria-valuenow')).toBe('229');
  });

  it('disc: hue by angle, saturation by radius', () => {
    show(
      <Inline>
        <ColorPickerWheel variant="disc" />
      </Inline>,
    );
    const disc = slider('Hue');
    expect(disc.getAttribute('aria-valuetext')).toBe(
      'Hue 220 degrees, Saturation 75%',
    );
    key(disc, 'ArrowUp', { shiftKey: true });
    expect(disc.getAttribute('aria-valuetext')).toBe(
      'Hue 220 degrees, Saturation 85%',
    );
  });
});

describe('ColorPickerGrid', () => {
  it('lays out a grey row and nine hue rows of twelve', () => {
    show(
      <Inline>
        <ColorPickerGrid />
      </Inline>,
    );
    expect(all('[role="row"]')).toHaveLength(10);
    expect(all('[data-slot="color-picker-grid-cell"]')).toHaveLength(120);
  });

  it('picks a cell and marks it, with one tab stop', () => {
    const onValueChangeEnd = vi.fn();
    show(
      <Inline onValueChangeEnd={onValueChangeEnd}>
        <ColorPickerGrid
          colors={[
            ['#ff0000', '#00ff00'],
            ['#0000ff', '#3366cc'],
          ]}
        />
      </Inline>,
    );
    const cells = all('[data-slot="color-picker-grid-cell"]') as HTMLElement[];
    // The current colour's cell is selected and is the tab stop.
    expect(cells[3].getAttribute('aria-pressed')).toBe('true');
    expect(cells.map((c) => c.tabIndex)).toEqual([-1, -1, -1, 0]);
    act(() => cells[0].click());
    expect(valueText()).toBe('#ff0000');
    expect(onValueChangeEnd).toHaveBeenCalledTimes(1);
    expect(cells[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('moves focus with the arrow keys', () => {
    show(
      <Inline defaultValue="#123456">
        <ColorPickerGrid
          colors={[
            ['#ff0000', '#00ff00'],
            ['#0000ff', '#ffffff'],
          ]}
        />
      </Inline>,
    );
    const cells = all('[data-slot="color-picker-grid-cell"]') as HTMLElement[];
    cells[0].focus();
    key(cells[0], 'ArrowRight');
    expect(document.activeElement).toBe(cells[1]);
    key(cells[1], 'ArrowDown');
    expect(document.activeElement).toBe(cells[3]);
    key(cells[3], 'Home');
    expect(document.activeElement).toBe(cells[2]);
  });
});

describe('ColorPickerChannelFields', () => {
  const field = (label: string) =>
    q<HTMLInputElement>(
      `[data-slot="color-picker-channel-fields"] input[aria-label="${label}"]`,
    );
  const type = (input: HTMLInputElement, text: string, k = 'Enter') => {
    act(() => {
      const set = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!;
      set.call(input, text);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    key(input, k);
  };

  it('matches the DS Input surface', () => {
    show(
      <Inline defaultFormat="rgb">
        <ColorPickerChannelFields />
      </Inline>,
    );
    const box = q('[data-slot="color-picker-channel-fields"]');
    expect(box.className).toContain('bg-field');
    expect(box.className).toContain('h-(--control-height)');
    expect(box.className).toContain('rounded-sm');
    // The soft line runs around the group, not only between fields.
    expect(box.className).toContain('border-border');
    expect(box.className).not.toContain('border-transparent');
    expect(box.className).not.toContain('bg-background');
  });

  it('shows one field per channel of the format, and alpha in percent', () => {
    show(
      <Inline defaultFormat="rgb">
        <ColorPickerFormatSelect />
        <ColorPickerChannelFields />
      </Inline>,
    );
    expect(
      ['Red', 'Green', 'Blue', 'Alpha'].map((l) => field(l).value),
    ).toEqual(['51', '102', '204', '100']);
    // The format is picked from the DS Select (a listbox), not a native one.
    const trigger = q<HTMLButtonElement>(
      '[data-slot="color-picker-format-select"] [data-slot="select-trigger"]',
    );
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.getAttribute('role')).toBe('combobox');
    expect(trigger.textContent).toBe('rgb');
    expect(trigger.getAttribute('aria-label')).toBe('Color format');
    key(trigger, 'Enter');
    const hex = all('[role="option"]').find(
      (o) => o.textContent === 'hex',
    ) as HTMLElement;
    key(hex, 'Enter');
    expect(field('Hex').value).toBe('#3366cc');
    expect(field('Red')).toBeNull();
  });

  it('applies a typed channel on Enter and steps with the arrows', () => {
    show(
      <Inline defaultFormat="rgb">
        <ColorPickerChannelFields />
      </Inline>,
    );
    type(field('Green'), '0');
    expect(valueText()).toBe('rgb(51 0 204)');
    key(field('Blue'), 'ArrowUp', { shiftKey: true });
    expect(valueText()).toBe('rgb(51 0 214)');
    type(field('Alpha'), '50');
    expect(valueText()).toBe('rgb(51 0 214 / 0.5)');
  });

  it('names each field in a tooltip', () => {
    show(
      <Inline defaultFormat="rgb">
        <ColorPickerChannelFields />
      </Inline>,
    );
    act(() => field('Green').focus());
    const tip = q('[data-slot="color-picker-channel-field-tooltip"]');
    expect(tip?.textContent).toContain('Green');
  });

  it('names the fields with channelLabels', () => {
    show(
      <Inline
        defaultFormat="rgb"
        channelLabels={{
          red: 'Vermelho',
          green: 'Verde',
          blue: 'Azul',
          alpha: 'Opacidade',
        }}
      >
        <ColorPickerChannelFields />
      </Inline>,
    );
    expect(
      ['Vermelho', 'Verde', 'Azul', 'Opacidade'].map((l) => field(l).value),
    ).toEqual(['51', '102', '204', '100']);
    expect(field('Red')).toBeNull();
  });

  it('drops a field that is not a number', () => {
    show(
      <Inline defaultFormat="rgb">
        <ColorPickerChannelFields alpha={false} />
      </Inline>,
    );
    expect(field('Alpha')).toBeNull();
    type(field('Red'), 'abc');
    expect(field('Red').value).toBe('51');
    expect(valueText()).toBe('rgb(51 102 204)');
  });
});

describe('ColorPickerCloseTrigger and save variants', () => {
  it('closes the popover', () => {
    const onOpenChange = vi.fn();
    show(
      <ColorPicker defaultOpen onOpenChange={onOpenChange}>
        <ColorPickerContent>
          <ColorPickerCloseTrigger />
        </ColorPickerContent>
      </ColorPicker>,
    );
    const close = q<HTMLButtonElement>(
      '[data-slot="color-picker-close-trigger"]',
    );
    expect(close.getAttribute('aria-label')).toBe('Close');
    act(() => close.click());
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(q('[data-slot="color-picker-content"]')).toBeNull();
  });

  it('renders the save trigger as a plain icon button', () => {
    show(
      <Inline>
        <ColorPickerSaveTrigger variant="icon" />
      </Inline>,
    );
    expect(
      q('[data-slot="color-picker-save-trigger"]').getAttribute('data-variant'),
    ).toBe('icon');
  });
});
