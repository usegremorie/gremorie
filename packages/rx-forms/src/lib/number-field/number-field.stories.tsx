import type { Meta, StoryObj } from '@storybook/react';

import { Label } from '../label';
import { NumberField } from './number-field';

/**
 * # NumberField
 *
 * A number input with step buttons, following the WAI-ARIA spinbutton
 * pattern. No browser spinner: the field is text (`inputmode="decimal"`).
 * Typed text commits on Enter or blur, rounded to `step` and kept inside
 * `min`/`max`. Arrows step, PageUp/PageDown and Shift+Arrow take `largeStep`,
 * Home/End go to the limits. The buttons repeat while held.
 */
const meta = {
  title: 'Inputs/Text/NumberField',
  component: NumberField,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof NumberField>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Workbench: every option of the field. */
export const Workbench: Story = {
  args: {
    defaultValue: 1,
    min: 0,
    max: 99,
    step: 1,
    largeStep: 10,
    disabled: false,
    placeholder: '0',
  },
  render: (args) => (
    <div className="flex w-48 flex-col gap-2">
      <Label htmlFor="quantity">Quantity</Label>
      <NumberField id="quantity" {...args} />
    </div>
  ),
};

/** Decimal step: commits are rounded to the step's precision. */
export const Decimal: Story = {
  render: () => (
    <div className="flex w-48 flex-col gap-2">
      <Label htmlFor="rate">Rate</Label>
      <NumberField id="rate" defaultValue={1.5} min={0} max={5} step={0.1} />
    </div>
  ),
};

/** Disabled. */
export const Disabled: Story = {
  render: () => (
    <NumberField
      aria-label="Quantity"
      className="w-48"
      defaultValue={3}
      disabled
    />
  ),
};
