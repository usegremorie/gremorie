import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { BrnPopoverContent } from '@spartan-ng/brain/popover';

import {
  ColorPicker,
  ColorPickerImports,
  type ColorFormat,
  type ColorPickerSpace,
} from './color-picker';

/**
 * ColorPicker - pick a colour on a saturation and brightness area, a palette
 * grid, a hue ring or a hue disc, with hue and alpha sliders; type it per
 * channel in any format, choose from swatches and keep saved colours. Angular
 * parity port of React `ColorPicker` from `@gremorie/rx-forms`; both share the
 * logic in `@gremorie/headless/color-picker`.
 */
const meta: Meta<ColorPicker> = {
  title: 'Inputs/Selection/ColorPicker',
  component: ColorPicker,
  tags: ['autodocs'],
  decorators: [
    moduleMetadata({ imports: [...ColorPickerImports, BrnPopoverContent] }),
  ],
  argTypes: {
    format: {
      control: 'inline-radio',
      options: ['oklch', 'hex', 'rgb', 'hsl'],
    },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<ColorPicker>;

const PRESETS = [
  'oklch(0.63 0.2 25)',
  'oklch(0.7 0.18 55)',
  'oklch(0.8 0.16 90)',
  'oklch(0.65 0.17 150)',
  'oklch(0.6 0.12 200)',
  'oklch(0.55 0.2 260)',
  'oklch(0.55 0.22 295)',
  'oklch(0.6 0.2 350)',
];

const panel = (alpha = true) => `
  <gr-color-picker-area />
  <gr-color-picker-channel-slider channel="hue" />
  ${alpha ? '<gr-color-picker-channel-slider channel="alpha" />' : ''}
  <div class="flex gap-2">
    <gr-color-picker-format-select />
    <input gr-color-picker-channel-input />
    <button gr-color-picker-eye-dropper-trigger></button>
  </div>
  <gr-color-picker-swatch-group aria-label="Presets">
    @for (c of presets; track c) {
      <button gr-color-picker-swatch-trigger [value]="c"></button>
    }
  </gr-color-picker-swatch-group>
  <gr-color-picker-saved-colors>
    <button gr-color-picker-save-trigger></button>
  </gr-color-picker-saved-colors>
`;

const inlineRender =
  (alpha = true): Story['render'] =>
  (args) => ({
    props: { ...args, presets: PRESETS },
    template: `
    <gr-color-picker
      inline
      class="w-72"
      [defaultValue]="defaultValue"
      [format]="format"
      [disabled]="disabled"
      [readOnly]="readOnly"
    >
      <gr-color-picker-content>${panel(alpha)}</gr-color-picker-content>
    </gr-color-picker>
  `,
  });

type Picker = 'area' | 'grid' | 'ring' | 'disc';

interface WorkbenchArgs {
  defaultValue?: string;
  defaultFormat?: ColorFormat;
  defaultSavedColors?: string[];
  inline?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  space?: ColorPickerSpace;
  /** Which picker sits on top. */
  picker?: Picker;
  showHeader?: boolean;
  showEyeDropper?: boolean;
  showAlpha?: boolean;
  showFields?: boolean;
  showSavedColors?: boolean;
}

const SAVED = [
  '#8e8e93',
  '#5b5bd6',
  '#22c55e',
  '#ff6b35',
  '#e5484d',
  '#ffd60a',
  '#12a594',
  '#7ce2fe',
  '#6e56cf',
];

/**
 * The full panel: header, a picker, eye dropper beside the hue and alpha
 * sliders, format and channel fields, saved colours. A flag left unset shows
 * its part.
 */
const fullPanel = `
  @if (showHeader !== false) {
    <div class="flex items-center justify-between">
      <label gr-color-picker-label class="text-base">Color Picker</label>
      <button gr-color-picker-close-trigger class="-mr-1.5"></button>
    </div>
  }
  @switch (picker ?? 'area') {
    @case ('grid') {
      <gr-color-picker-grid />
    }
    @case ('ring') {
      <gr-color-picker-wheel />
    }
    @case ('disc') {
      <gr-color-picker-wheel variant="disc" />
    }
    @default {
      <gr-color-picker-area />
    }
  }
  <div class="flex items-center gap-3">
    @if (showEyeDropper !== false) {
      <button gr-color-picker-eye-dropper-trigger variant="ghost" class="-ml-2"></button>
    }
    <div class="grid flex-1 gap-3">
      <gr-color-picker-channel-slider channel="hue" />
      @if (showAlpha !== false) {
        <gr-color-picker-channel-slider channel="alpha" />
      }
    </div>
  </div>
  @if (showFields !== false) {
    <div class="flex gap-2">
      <gr-color-picker-format-select />
      <gr-color-picker-channel-fields [alpha]="showAlpha !== false" />
    </div>
  }
  @if (showSavedColors !== false) {
    <div class="grid gap-2">
      <div class="flex items-center justify-between">
        <span class="font-medium text-sm">Saved Colors</span>
        <button gr-color-picker-save-trigger variant="icon" class="-mr-1.5"></button>
      </div>
      <gr-color-picker-saved-colors class="[&_[data-slot=color-picker-swatch]]:size-6" />
    </div>
  }
`;

const workbenchRender = (args: WorkbenchArgs) => ({
  props: { ...args },
  // Remounts when the defaults change, so the controls apply at once.
  template: `
    @for (k of [defaultValue + '-' + defaultFormat]; track k) {
      <gr-color-picker
        [inline]="!!inline"
        [defaultValue]="defaultValue ?? 'oklch(0 0 0)'"
        [format]="defaultFormat ?? 'oklch'"
        [savedColors]="defaultSavedColors ?? []"
        [space]="space ?? 'hsv'"
        [disabled]="!!disabled"
        [readOnly]="!!readOnly"
      >
        @if (inline) {
          <gr-color-picker-content
            class="rounded-xl border bg-popover-surface p-4 text-popover-foreground shadow-md"
          >${fullPanel}</gr-color-picker-content>
        } @else {
          <button gr-color-picker-trigger></button>
          <ng-template brnPopoverContent>
            <gr-color-picker-content>${fullPanel}</gr-color-picker-content>
          </ng-template>
        }
      </gr-color-picker>
    }
  `,
});

const workbenchArgTypes = {
  defaultFormat: {
    control: 'inline-radio',
    options: ['oklch', 'hex', 'rgb', 'hsl'],
  },
  picker: {
    control: 'inline-radio',
    options: ['area', 'grid', 'ring', 'disc'],
  },
  space: { control: 'inline-radio', options: ['hsv', 'oklch'] },
  inline: { control: 'boolean' },
} as const;

/**
 * Workbench preset: renders the IDENTICAL use case as the React `Workbench`
 * story in `rx-forms`. Keep both datasets in sync.
 */
export const Workbench: StoryObj<WorkbenchArgs> = {
  args: {
    defaultValue: '#5b5bd6',
    defaultFormat: 'rgb',
    defaultSavedColors: SAVED,
    inline: true,
    space: 'hsv',
    picker: 'area',
    showHeader: true,
    showEyeDropper: true,
    showAlpha: true,
    showFields: true,
    showSavedColors: true,
  },
  argTypes: workbenchArgTypes,
  render: workbenchRender,
};

/** Palette grid on top. */
export const Grid: StoryObj<WorkbenchArgs> = {
  args: { ...Workbench.args, picker: 'grid', defaultValue: '#a3a300' },
  argTypes: workbenchArgTypes,
  render: workbenchRender,
};

/** Hue ring around the saturation and brightness square. */
export const Ring: StoryObj<WorkbenchArgs> = {
  args: { ...Workbench.args, picker: 'ring' },
  argTypes: workbenchArgTypes,
  render: workbenchRender,
};

/** Hue disc: hue by angle, saturation by distance from the centre. */
export const Disc: StoryObj<WorkbenchArgs> = {
  args: { ...Workbench.args, picker: 'disc' },
  argTypes: workbenchArgTypes,
  render: workbenchRender,
};

/** Trigger and field; the panel opens in a popover. */
export const Default: Story = {
  args: { defaultValue: 'oklch(0.55 0.2 260)', format: 'oklch' },
  render: (args) => ({
    props: { ...args, presets: PRESETS },
    template: `
      <gr-color-picker [defaultValue]="defaultValue" [format]="format">
        <label gr-color-picker-label>Brand color</label>
        <gr-color-picker-control class="w-60">
          <button gr-color-picker-trigger></button>
          <input gr-color-picker-channel-input />
        </gr-color-picker-control>
        <ng-template brnPopoverContent>
          <gr-color-picker-content>${panel()}</gr-color-picker-content>
        </ng-template>
      </gr-color-picker>
    `,
  }),
};

/** In place, without a popover. */
export const Inline: Story = {
  args: { defaultValue: 'oklch(0.65 0.17 150)', format: 'oklch' },
  render: inlineRender(),
};

/** Opaque colours only: no alpha slider, hex field. */
export const WithoutAlpha: Story = {
  args: { defaultValue: '#3366cc', format: 'hex' },
  render: inlineRender(false),
};

/** Saved colours kept by the app (two-way). */
export const SavedColors: Story = {
  render: () => ({
    props: {
      value: 'oklch(0.7 0.18 55)',
      saved: ['oklch(0.63 0.2 25)', 'oklch(0.55 0.2 260)'],
    },
    template: `
      <gr-color-picker inline class="w-72" [(value)]="value" [(savedColors)]="saved">
        <gr-color-picker-content>
          <gr-color-picker-area />
          <gr-color-picker-channel-slider channel="hue" />
          <gr-color-picker-saved-colors>
            <button gr-color-picker-save-trigger></button>
          </gr-color-picker-saved-colors>
          <gr-color-picker-value-text />
        </gr-color-picker-content>
      </gr-color-picker>
    `,
  }),
};

/** Disabled. */
export const Disabled: StoryObj<WorkbenchArgs> = {
  args: { defaultValue: 'oklch(0.55 0.2 260)', inline: true, disabled: true },
  render: workbenchRender,
};
