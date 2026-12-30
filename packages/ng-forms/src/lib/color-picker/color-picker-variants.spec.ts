import { Component, input, signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';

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
  ColorPickerTrigger,
  ColorPickerValueText,
  ColorPickerWheel,
  type ChannelLabels,
  type ColorFormat,
  type ColorPickerSpace,
  type ColorPickerValueChangeDetails,
} from './color-picker';

const PARTS = [
  ColorPicker,
  ColorPickerArea,
  ColorPickerChannelFields,
  ColorPickerChannelSlider,
  ColorPickerContent,
  ColorPickerFormatSelect,
  ColorPickerGrid,
  ColorPickerSaveTrigger,
  ColorPickerValueText,
  ColorPickerWheel,
];

/** One host per case; `part` picks what goes in the panel. */
@Component({
  standalone: true,
  imports: [...PARTS],
  template: `
    <gr-color-picker
      inline
      [defaultValue]="defaultValue()"
      [format]="format()"
      [space]="space()"
      [channelLabels]="channelLabels()"
      (valueChangeEnd)="ends.push($event)"
    >
      <gr-color-picker-content>
        @switch (part()) {
          @case ('area') {
            <gr-color-picker-area />
          }
          @case ('area-hue') {
            <gr-color-picker-area />
            <gr-color-picker-channel-slider channel="hue" />
          }
          @case ('hue') {
            <gr-color-picker-channel-slider channel="hue" />
          }
          @case ('ring') {
            <gr-color-picker-wheel />
          }
          @case ('disc') {
            <gr-color-picker-wheel variant="disc" />
          }
          @case ('grid') {
            <gr-color-picker-grid />
          }
          @case ('grid-custom') {
            <gr-color-picker-grid [colors]="colors()" />
          }
          @case ('fields-select') {
            <gr-color-picker-format-select />
            <gr-color-picker-channel-fields />
          }
          @case ('fields') {
            <gr-color-picker-channel-fields />
          }
          @case ('fields-no-alpha') {
            <gr-color-picker-channel-fields [alpha]="false" />
          }
          @case ('save-icon') {
            <button
              gr-color-picker-save-trigger
              variant="icon"
              aria-label="Save color"
            ></button>
          }
        }
        <gr-color-picker-value-text />
      </gr-color-picker-content>
    </gr-color-picker>
  `,
})
class Inline {
  part = input.required<string>();
  defaultValue = signal('#3366cc');
  format = signal<ColorFormat>('hex');
  space = signal<ColorPickerSpace>('hsv');
  channelLabels = signal<ChannelLabels>({});
  colors = signal<string[][]>([]);
  ends: ColorPickerValueChangeDetails[] = [];
}

@Component({
  standalone: true,
  imports: [
    ColorPicker,
    ColorPickerTrigger,
    ColorPickerContent,
    ColorPickerCloseTrigger,
    BrnPopoverContent,
  ],
  template: `
    <gr-color-picker [(open)]="open">
      <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
      <button gr-color-picker-trigger></button>
      <ng-template brnPopoverContent>
        <gr-color-picker-content>
          <!-- The default label is under test. -->
          <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
          <button gr-color-picker-close-trigger></button>
        </gr-color-picker-content>
      </ng-template>
    </gr-color-picker>
  `,
})
class PopoverHost {
  open = signal(false);
}

beforeEach(() => {
  // jsdom has no canvas; the OKLCH area paints nothing.
  HTMLCanvasElement.prototype.getContext = (() =>
    null) as unknown as HTMLCanvasElement['getContext'];
});

afterEach(() => {
  document
    .querySelectorAll('.cdk-overlay-container')
    .forEach((el) => (el.innerHTML = ''));
});

let fixture: ComponentFixture<Inline>;

function show(part: string, setup: (host: Inline) => void = () => undefined) {
  TestBed.configureTestingModule({ imports: [Inline] });
  fixture = TestBed.createComponent(Inline);
  fixture.componentRef.setInput('part', part);
  setup(fixture.componentInstance);
  fixture.detectChanges();
  return fixture;
}

const q = <T extends Element>(sel: string) =>
  document.querySelector<T>(sel) as T;
const all = (sel: string) => [...document.querySelectorAll(sel)];
const slider = (name: string) =>
  q<HTMLElement>(`[role="slider"][aria-label="${name}"]`);
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => {
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, ...init }),
  );
  fixture.detectChanges();
};
const valueText = () =>
  q('[data-slot="color-picker-value-text"]').textContent?.trim();

describe('ColorPicker in HSV space (the default)', () => {
  it('draws the area as saturation by brightness', () => {
    show('area');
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
    show('area');
    key(slider('Color'), 'ArrowRight', { shiftKey: true });
    expect(slider('Color').getAttribute('aria-valuetext')).toBe(
      'Saturation 85%, Brightness 80%',
    );
    key(slider('Color'), 'End');
    expect(valueText()).toBe('#0044cc');
  });

  it('keeps the hue when the colour goes black and comes back', () => {
    show('area-hue');
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('220');
    for (let i = 0; i < 9; i++) key(slider('Color'), 'PageDown');
    expect(valueText()).toBe('#000000');
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('220');
    key(slider('Color'), 'PageUp');
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('220');
    expect(valueText()).not.toBe('#1a1a1a');
  });

  it('uses the HSV hue on the hue slider', () => {
    show('hue');
    key(slider('Hue'), 'ArrowLeft', { shiftKey: true });
    expect(slider('Hue').getAttribute('aria-valuenow')).toBe('210');
    expect(slider('Hue').getAttribute('aria-valuetext')).toBe(
      'Hue 210 degrees',
    );
  });

  it('keeps the OKLCH area when asked', () => {
    show('area', (h) => h.space.set('oklch'));
    expect(
      q('[data-slot="color-picker-area"]').getAttribute('data-space'),
    ).toBe('oklch');
  });
});

describe('ColorPickerWheel', () => {
  it('ring: spins the hue and holds the square inside', () => {
    show('ring');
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
    show('disc');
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
    show('grid');
    expect(all('[role="row"]')).toHaveLength(10);
    expect(all('[data-slot="color-picker-grid-cell"]')).toHaveLength(120);
  });

  it('picks a cell and marks it, with one tab stop', () => {
    const f = show('grid-custom', (h) =>
      h.colors.set([
        ['#ff0000', '#00ff00'],
        ['#0000ff', '#3366cc'],
      ]),
    );
    const cells = all('[data-slot="color-picker-grid-cell"]') as HTMLElement[];
    // The current colour's cell is selected and is the tab stop.
    expect(cells[3].getAttribute('aria-pressed')).toBe('true');
    expect(cells.map((c) => c.tabIndex)).toEqual([-1, -1, -1, 0]);
    cells[0].click();
    f.detectChanges();
    expect(valueText()).toBe('#ff0000');
    expect(f.componentInstance.ends).toHaveLength(1);
    expect(cells[0].getAttribute('aria-pressed')).toBe('true');
  });

  it('moves focus with the arrow keys', () => {
    show('grid-custom', (h) => {
      h.defaultValue.set('#123456');
      h.colors.set([
        ['#ff0000', '#00ff00'],
        ['#0000ff', '#ffffff'],
      ]);
    });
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
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    key(input, k);
  };
  const rgb = (h: Inline) => h.format.set('rgb');

  it('matches the DS Input surface', () => {
    show('fields', rgb);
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
    const f = show('fields-select', rgb);
    expect(
      ['Red', 'Green', 'Blue', 'Alpha'].map((l) => field(l).value),
    ).toEqual(['51', '102', '204', '100']);
    // The format is picked from the DS Select (a listbox), not a native one.
    const trigger = q<HTMLButtonElement>(
      '[data-slot="color-picker-format-select"] [data-slot="select-trigger"]',
    );
    expect(trigger.tagName).toBe('BUTTON');
    expect(trigger.textContent?.trim()).toBe('rgb');
    expect(q(`label[for="${trigger.id}"]`)?.textContent?.trim()).toBe(
      'Color format',
    );
    // jsdom lacks what the listbox calls to keep the active option in view.
    Element.prototype.scrollIntoView = () => undefined;
    trigger.click();
    f.detectChanges();
    const hex = all('[data-slot="select-item"], [role="option"]').find(
      (o) => o.textContent?.trim() === 'hex',
    ) as HTMLElement;
    hex.click();
    f.detectChanges();
    expect(field('Hex').value).toBe('#3366cc');
    expect(field('Red')).toBeNull();
  });

  it('applies a typed channel on Enter and steps with the arrows', () => {
    show('fields', rgb);
    type(field('Green'), '0');
    expect(valueText()).toBe('rgb(51 0 204)');
    key(field('Blue'), 'ArrowUp', { shiftKey: true });
    expect(valueText()).toBe('rgb(51 0 214)');
    type(field('Alpha'), '50');
    expect(valueText()).toBe('rgb(51 0 214 / 0.5)');
  });

  it('names the fields with channelLabels', () => {
    show('fields', (h) => {
      rgb(h);
      h.channelLabels.set({
        red: 'Vermelho',
        green: 'Verde',
        blue: 'Azul',
        alpha: 'Opacidade',
      });
    });
    expect(
      ['Vermelho', 'Verde', 'Azul', 'Opacidade'].map((l) => field(l).value),
    ).toEqual(['51', '102', '204', '100']);
    expect(field('Red')).toBeNull();
  });

  it('drops a field that is not a number', () => {
    show('fields-no-alpha', rgb);
    expect(field('Alpha')).toBeNull();
    type(field('Red'), 'abc');
    expect(field('Red').value).toBe('51');
    expect(valueText()).toBe('rgb(51 102 204)');
  });
});

describe('ColorPickerCloseTrigger and save variants', () => {
  it('closes the popover', async () => {
    TestBed.configureTestingModule({ imports: [PopoverHost] });
    const f = TestBed.createComponent(PopoverHost);
    f.detectChanges();
    q<HTMLButtonElement>('[data-slot="color-picker-trigger"]').click();
    f.detectChanges();
    expect(f.componentInstance.open()).toBe(true);
    const close = q<HTMLButtonElement>(
      '[data-slot="color-picker-close-trigger"]',
    );
    expect(close.getAttribute('aria-label')).toBe('Close');
    close.click();
    f.detectChanges();
    await f.whenStable();
    f.detectChanges();
    expect(f.componentInstance.open()).toBe(false);
    expect(q('[data-slot="color-picker-content"]')).toBeNull();
  });

  it('renders the save trigger as a plain icon button', () => {
    show('save-icon');
    expect(
      q('[data-slot="color-picker-save-trigger"]').getAttribute('data-variant'),
    ).toBe('icon');
  });
});
