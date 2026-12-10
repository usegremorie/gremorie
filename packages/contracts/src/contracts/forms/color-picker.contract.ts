import { defineContract } from '../../types';

/**
 * ColorPicker - pick a colour on an area, a palette grid, a hue ring or a hue
 * disc, with channel sliders; type it per channel in any format, choose from
 * swatches and keep saved colours. Both editions
 * share the logic in `@gremorie/headless/color-picker`.
 * React: `@gremorie/rx-forms`. Angular: `@gremorie/ng-forms`.
 */
export const colorPicker = defineContract({
  name: 'color-picker',
  category: 'forms',
  status: 'stable',
  anatomy: `
    <color-picker>
    └─ root (shared state)
       ├─ label
       ├─ control
       │  ├─ trigger (opens the popover)
       │  └─ channel-input (css, hex or one channel)
       └─ content (popover, or in place with inline)
          ├─ close-trigger
          ├─ area (2D: saturation x brightness in hsv, chroma x lightness in oklch)
          │  └─ area-thumb
          ├─ grid (palette grid)
          ├─ wheel (hue ring around an area, or hue disc)
          ├─ channel-slider (hue, alpha, lightness or chroma)
          ├─ format-select
          ├─ channel-fields (one field per channel, plus alpha)
          ├─ eye-dropper-trigger (only where the browser supports it)
          ├─ swatch-group
          │  └─ swatch-trigger
          │     └─ swatch (+ transparency-grid under alpha)
          ├─ saved-colors
          │  └─ save-trigger
          └─ value-text`,
  props: [
    {
      name: 'value',
      type: 'string',
      adapts: {
        ng: 'input: value + output: valueChange, two-way [(value)]; also ControlValueAccessor',
      },
      desc: 'Colour as CSS text (controlled).',
    },
    {
      name: 'defaultValue',
      type: 'string',
      default: 'oklch(0 0 0)',
      desc: 'Initial colour (uncontrolled).',
    },
    {
      name: 'onValueChange',
      type: '(details: { value: Color; valueAsString: string }) => void',
      adapts: { ng: 'output: valueChange (emits the string)' },
      desc: 'Fires on every change, while dragging too.',
    },
    {
      name: 'onValueChangeEnd',
      type: '(details: { value: Color; valueAsString: string }) => void',
      adapts: { ng: 'output: valueChangeEnd' },
      desc: 'Fires when a change is committed: drag released, key, swatch or field.',
    },
    {
      name: 'format',
      type: "'oklch' | 'hex' | 'rgb' | 'hsl'",
      options: ['oklch', 'hex', 'rgb', 'hsl'],
      adapts: { ng: 'model: format (two-way)' },
      desc: 'Format of the value text and of the field (controlled).',
    },
    {
      name: 'defaultFormat',
      type: "'oklch' | 'hex' | 'rgb' | 'hsl'",
      default: 'oklch',
      options: ['oklch', 'hex', 'rgb', 'hsl'],
      control: 'select',
      adapts: { ng: 'model: format' },
      desc: 'Initial format (uncontrolled).',
    },
    {
      name: 'onFormatChange',
      type: '(format: ColorFormat) => void',
      adapts: { ng: 'model: format (two-way)' },
      desc: 'Fires when the format changes.',
    },
    {
      name: 'open',
      type: 'boolean',
      adapts: { ng: 'model: open (two-way)' },
      desc: 'Popover open state (controlled).',
    },
    {
      name: 'defaultOpen',
      type: 'boolean',
      default: false,
      adapts: { ng: 'model: open' },
      desc: 'Initial open state (uncontrolled).',
    },
    {
      name: 'onOpenChange',
      type: '(open: boolean) => void',
      adapts: { ng: 'model: open (two-way)' },
      desc: 'Fires when the popover opens or closes.',
    },
    {
      name: 'inline',
      type: 'boolean',
      default: false,
      desc: 'Render the panel in place, without a popover.',
    },
    {
      name: 'closeOnSelect',
      type: 'boolean',
      default: false,
      desc: 'Close the popover when a swatch is picked.',
    },
    {
      name: 'savedColors',
      type: 'string[]',
      adapts: { ng: 'model: savedColors (two-way)' },
      desc: 'Saved colours, newest first (controlled).',
    },
    {
      name: 'defaultSavedColors',
      type: 'string[]',
      adapts: { ng: 'model: savedColors' },
      desc: 'Initial saved colours (uncontrolled). Defaults to none.',
    },
    {
      name: 'onSavedColorsChange',
      type: '(colors: string[]) => void',
      adapts: { ng: 'model: savedColors (two-way)' },
      desc: 'Fires when a colour is saved or removed.',
    },
    {
      name: 'maxSavedColors',
      type: 'number',
      default: 16,
      desc: 'Most saved colours kept; the oldest goes first.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: false,
      desc: 'Disables every part.',
    },
    {
      name: 'readOnly',
      type: 'boolean',
      default: false,
      desc: 'Shows the value but takes no changes.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: false,
      desc: 'Marks the hidden form input as required.',
    },
    {
      name: 'invalid',
      type: 'boolean',
      default: false,
      desc: 'Error styling on the trigger and field.',
    },
    {
      name: 'name',
      type: 'string',
      desc: 'Form field name: renders a hidden input with the value.',
    },
    {
      name: 'channelLabels',
      type: 'ChannelLabels',
      desc: 'Channel names in assistive text and in the channel fields, to translate them.',
    },
    {
      name: 'space',
      type: "'hsv' | 'oklch'",
      default: 'hsv',
      options: ['hsv', 'oklch'],
      desc: 'Coordinates of the area, hue slider, ring and disc: saturation and brightness, or chroma and lightness. The value stays OKLCH.',
    },
    {
      name: 'className',
      type: 'string',
      adapts: { rx: 'inherited: div props', ng: 'input: class' },
      desc: 'Merged onto the root.',
    },
  ],
  guidance: {
    summary:
      'Pick a colour on an area, grid, ring or disc with sliders, type it per channel, or choose from swatches and saved colours.',
    whenToUse: [
      'Let people choose any colour: a brand colour, a theme accent, a label colour.',
      'Offer presets with swatches and keep the colours someone reuses as saved colours.',
    ],
    whenNotToUse: [
      { text: 'Choosing from a short fixed palette only', use: 'radio-group' },
      { text: 'A colour that is just text in a form', use: 'input' },
    ],
    rules: [
      'Values stay OKLCH while editing; format only changes how the value is printed.',
      'space="hsv" (default) gives the classic saturation and brightness square; space="oklch" gives even steps for the eye.',
      'Hex, rgb and hsl print the closest sRGB colour; oklch keeps the chosen one.',
      'Keep the alpha slider off when the value cannot be translucent.',
      'Saved colours are controlled: store them where the app keeps preferences.',
    ],
    example:
      '<color-picker defaultValue="oklch(0.55 0.2 260)"><trigger /><content><area /><channel-slider channel="hue" /></content></color-picker>',
  },
  preview: {
    rx: 'inputs-selection-colorpicker--workbench',
    ng: 'inputs-selection-colorpicker--workbench',
  },
  tag: { rx: 'ColorPicker', ng: 'gr-color-picker' },
  example: {
    defaultValue: '#5b5bd6',
    defaultFormat: 'rgb',
    inline: true,
    space: 'hsv',
    disabled: false,
  },
  demo: [
    {
      name: 'picker',
      type: 'string',
      default: 'area',
      options: ['area', 'grid', 'ring', 'disc'],
      desc: 'Composition demo: which picker sits on top (area, grid, wheel ring or wheel disc).',
    },
    {
      name: 'showHeader',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: title and close button.',
    },
    {
      name: 'showEyeDropper',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: eye dropper beside the sliders (shown only where the browser supports it).',
    },
    {
      name: 'showAlpha',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: alpha slider and alpha field.',
    },
    {
      name: 'showFields',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: format select and channel fields.',
    },
    {
      name: 'showSavedColors',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: saved colours with the save button.',
    },
  ],
  figma: { nodeId: null },
});
