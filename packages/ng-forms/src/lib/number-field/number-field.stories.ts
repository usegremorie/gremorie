import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import { Label } from '../label/label';
import { NumberField } from './number-field';

/**
 * NumberField - a number input with step buttons (WAI-ARIA spinbutton).
 * Mirrors React `NumberField`. No browser spinner; typed text commits on
 * Enter or blur, rounded to `step` and kept inside `min`/`max`.
 */
const meta: Meta<NumberField> = {
  title: 'Inputs/Text/NumberField',
  component: NumberField,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [moduleMetadata({ imports: [NumberField, Label] })],
};

export default meta;
type Story = StoryObj<NumberField>;

interface WorkbenchArgs {
  defaultValue?: number | null;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  disabled?: boolean;
  placeholder?: string;
}

/** Workbench: every option of the field. */
export const Workbench: StoryObj<WorkbenchArgs> = {
  args: {
    defaultValue: 1,
    min: 0,
    max: 99,
    step: 1,
    largeStep: 10,
    disabled: false,
    placeholder: '0',
  },
  render: (args) => ({
    props: args,
    template: `
      <div class="flex w-48 flex-col gap-2">
        <gr-label for="quantity">Quantity</gr-label>
        <gr-number-field
          id="quantity"
          [value]="defaultValue ?? null"
          [min]="min"
          [max]="max"
          [step]="step ?? 1"
          [largeStep]="largeStep ?? 10"
          [disabled]="!!disabled"
          [placeholder]="placeholder ?? ''"
        />
      </div>
    `,
  }),
};

/** Decimal step: commits are rounded to the step's precision. */
export const Decimal: Story = {
  render: () => ({
    template: `
      <div class="flex w-48 flex-col gap-2">
        <gr-label for="rate">Rate</gr-label>
        <gr-number-field id="rate" [value]="1.5" [min]="0" [max]="5" [step]="0.1" />
      </div>
    `,
  }),
};

/** Disabled. */
export const Disabled: Story = {
  render: () => ({
    template: `<gr-number-field aria-label="Quantity" class="w-48" [value]="3" [disabled]="true" />`,
  }),
};
