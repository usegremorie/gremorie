import type { Meta, StoryObj } from '@storybook/react';
import * as React from 'react';

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerChannelFields,
  ColorPickerChannelInput,
  ColorPickerChannelSlider,
  ColorPickerCloseTrigger,
  ColorPickerContent,
  ColorPickerControl,
  ColorPickerEyeDropperTrigger,
  ColorPickerFormatSelect,
  ColorPickerGrid,
  ColorPickerLabel,
  ColorPickerSaveTrigger,
  ColorPickerSavedColors,
  ColorPickerSwatchGroup,
  ColorPickerSwatchTrigger,
  ColorPickerTrigger,
  ColorPickerValueText,
  ColorPickerWheel,
  type ColorPickerProps,
} from './color-picker';

/**
 * # Color Picker
 *
 * Pick a colour on a saturation and brightness area, a palette grid, a hue
 * ring or a hue disc, with hue and alpha sliders; type it per channel in any
 * format, choose from swatches and keep saved colours.
 * Opens in a popover from the trigger, or renders in place with `inline`.
 *
 * ## Anatomy
 *
 * ```text
 * ColorPicker                       root, shared state
 * ├─ ColorPickerLabel
 * ├─ ColorPickerControl
 * │  ├─ ColorPickerTrigger          opens the popover
 * │  └─ ColorPickerChannelInput     text field (css, hex or a channel)
 * └─ ColorPickerContent             panel
 *    ├─ ColorPickerCloseTrigger
 *    ├─ ColorPickerArea             2D area (saturation x brightness in hsv)
 *    │  └─ ColorPickerAreaThumb
 *    ├─ ColorPickerGrid             palette grid
 *    ├─ ColorPickerWheel            hue ring (with an area) or hue disc
 *    ├─ ColorPickerChannelSlider    hue, alpha, lightness or chroma
 *    ├─ ColorPickerFormatSelect
 *    ├─ ColorPickerChannelFields    one field per channel, plus alpha
 *    ├─ ColorPickerEyeDropperTrigger
 *    ├─ ColorPickerSwatchGroup
 *    │  └─ ColorPickerSwatchTrigger
 *    │     └─ ColorPickerSwatch
 *    └─ ColorPickerSavedColors
 *       └─ ColorPickerSaveTrigger
 * ```
 *
 * ## Variables (design tokens)
 *
 * | Token | Used for |
 * | --- | --- |
 * | `--popover-surface` | panel surface |
 * | `--border` | swatch and track hairline |
 * | `--field` | text field |
 * | `--ring` | focus and hover ring |
 * | `--muted`, `--background` | transparency checkerboard |
 */
const meta = {
  title: 'Inputs/Selection/ColorPicker',
  component: ColorPicker,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: {
    defaultFormat: {
      control: 'inline-radio',
      options: ['oklch', 'hex', 'rgb', 'hsl'],
    },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    inline: { control: 'boolean' },
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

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

function Panel({ alpha = true }: { alpha?: boolean }) {
  return (
    <>
      <ColorPickerArea />
      <ColorPickerChannelSlider channel="hue" />
      {alpha ? <ColorPickerChannelSlider channel="alpha" /> : null}
      <div className="flex gap-2">
        <ColorPickerFormatSelect />
        <ColorPickerChannelInput />
        <ColorPickerEyeDropperTrigger />
      </div>
      <ColorPickerSwatchGroup aria-label="Presets">
        {PRESETS.map((c) => (
          <ColorPickerSwatchTrigger key={c} value={c} />
        ))}
      </ColorPickerSwatchGroup>
      <ColorPickerSavedColors>
        <ColorPickerSaveTrigger />
      </ColorPickerSavedColors>
    </>
  );
}

type Picker = 'area' | 'grid' | 'ring' | 'disc';

interface WorkbenchArgs extends ColorPickerProps {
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
 * sliders, format and channel fields, saved colours.
 */
function FullPanel({
  picker = 'area',
  showHeader = true,
  showEyeDropper = true,
  showAlpha = true,
  showFields = true,
  showSavedColors = true,
}: Omit<WorkbenchArgs, keyof ColorPickerProps>) {
  return (
    <>
      {showHeader ? (
        <div className="flex items-center justify-between">
          <ColorPickerLabel className="text-base">
            Color Picker
          </ColorPickerLabel>
          <ColorPickerCloseTrigger className="-mr-1.5" />
        </div>
      ) : null}
      {picker === 'grid' ? <ColorPickerGrid /> : null}
      {picker === 'ring' ? <ColorPickerWheel /> : null}
      {picker === 'disc' ? <ColorPickerWheel variant="disc" /> : null}
      {picker === 'area' ? <ColorPickerArea /> : null}
      <div className="flex items-center gap-3">
        {showEyeDropper ? (
          <ColorPickerEyeDropperTrigger variant="ghost" className="-ml-2" />
        ) : null}
        <div className="grid flex-1 gap-3">
          <ColorPickerChannelSlider channel="hue" />
          {showAlpha ? <ColorPickerChannelSlider channel="alpha" /> : null}
        </div>
      </div>
      {showFields ? (
        <div className="flex gap-2">
          <ColorPickerFormatSelect />
          <ColorPickerChannelFields alpha={showAlpha} />
        </div>
      ) : null}
      {showSavedColors ? (
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-sm">Saved Colors</span>
            <ColorPickerSaveTrigger variant="icon" className="-mr-1.5" />
          </div>
          <ColorPickerSavedColors className="[&_[data-slot=color-picker-swatch]]:size-6" />
        </div>
      ) : null}
    </>
  );
}

/**
 * Workbench preset: renders the IDENTICAL use case as the Angular `Workbench`
 * story in `ng-forms`. Keep both datasets in sync.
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
  argTypes: {
    picker: {
      control: 'inline-radio',
      options: ['area', 'grid', 'ring', 'disc'],
    },
    space: { control: 'inline-radio', options: ['hsv', 'oklch'] },
  },
  render: ({
    picker,
    showHeader,
    showEyeDropper,
    showAlpha,
    showFields,
    showSavedColors,
    ...args
  }) => (
    // Remounts when the defaults change, so the controls apply at once.
    <ColorPicker key={`${args.defaultValue}-${args.defaultFormat}`} {...args}>
      {args.inline ? null : <ColorPickerTrigger />}
      <ColorPickerContent
        className={
          args.inline
            ? 'rounded-xl border bg-popover-surface p-4 text-popover-foreground shadow-md'
            : undefined
        }
      >
        <FullPanel
          picker={picker}
          showHeader={showHeader}
          showEyeDropper={showEyeDropper}
          showAlpha={showAlpha}
          showFields={showFields}
          showSavedColors={showSavedColors}
        />
      </ColorPickerContent>
    </ColorPicker>
  ),
};

/** Palette grid on top. */
export const Grid: StoryObj<WorkbenchArgs> = {
  args: { ...Workbench.args, picker: 'grid', defaultValue: '#a3a300' },
  argTypes: Workbench.argTypes,
  render: Workbench.render,
};

/** Hue ring around the saturation and brightness square. */
export const Ring: StoryObj<WorkbenchArgs> = {
  args: { ...Workbench.args, picker: 'ring' },
  argTypes: Workbench.argTypes,
  render: Workbench.render,
};

/** Hue disc: hue by angle, saturation by distance from the centre. */
export const Disc: StoryObj<WorkbenchArgs> = {
  args: { ...Workbench.args, picker: 'disc' },
  argTypes: Workbench.argTypes,
  render: Workbench.render,
};

/** Trigger and field; the panel opens in a popover. */
export const Default: Story = {
  args: { defaultValue: 'oklch(0.55 0.2 260)' },
  render: (args) => (
    <ColorPicker {...args}>
      <ColorPickerLabel>Brand color</ColorPickerLabel>
      <ColorPickerControl className="w-60">
        <ColorPickerTrigger />
        <ColorPickerChannelInput />
      </ColorPickerControl>
      <ColorPickerContent>
        <Panel />
      </ColorPickerContent>
    </ColorPicker>
  ),
};

/** In place, without a popover. */
export const Inline: Story = {
  args: { defaultValue: 'oklch(0.65 0.17 150)', inline: true },
  render: (args) => (
    <ColorPicker {...args} className="w-72">
      <ColorPickerContent>
        <Panel />
      </ColorPickerContent>
    </ColorPicker>
  ),
};

/** Opaque colours only: no alpha slider, hex field. */
export const WithoutAlpha: Story = {
  args: { defaultValue: '#3366cc', defaultFormat: 'hex', inline: true },
  render: (args) => (
    <ColorPicker {...args} className="w-72">
      <ColorPickerContent>
        <Panel alpha={false} />
      </ColorPickerContent>
    </ColorPicker>
  ),
};

/** Saved colours kept by the app (here in state). */
export const SavedColors: Story = {
  args: { inline: true },
  render: function Render(args) {
    const [saved, setSaved] = React.useState([
      'oklch(0.63 0.2 25)',
      'oklch(0.55 0.2 260)',
    ]);
    const [value, setValue] = React.useState('oklch(0.7 0.18 55)');
    return (
      <div className="grid w-72 gap-3">
        <ColorPicker
          {...args}
          value={value}
          onValueChange={(d) => setValue(d.valueAsString)}
          savedColors={saved}
          onSavedColorsChange={setSaved}
        >
          <ColorPickerContent>
            <ColorPickerArea />
            <ColorPickerChannelSlider channel="hue" />
            <ColorPickerSavedColors>
              <ColorPickerSaveTrigger />
            </ColorPickerSavedColors>
            <ColorPickerValueText />
          </ColorPickerContent>
        </ColorPicker>
      </div>
    );
  },
};

/** Disabled. */
export const Disabled: Story = {
  args: { defaultValue: 'oklch(0.55 0.2 260)', inline: true, disabled: true },
  render: Workbench.render,
};
