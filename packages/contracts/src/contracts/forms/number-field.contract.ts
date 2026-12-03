import { defineContract } from '../../types';

/**
 * NumberField - number input with step buttons (WAI-ARIA spinbutton).
 * React: `@gremorie/rx-forms`. Angular: `@gremorie/ng-forms`. Logic shared
 * through `@gremorie/headless/number-field`.
 */
export const numberField = defineContract({
  name: 'number-field',
  category: 'forms',
  status: 'stable',
  anatomy: `
    <number-field> (input group frame)
    ├─ input (type=text, inputmode=decimal, role=spinbutton)
    └─ number-field-steppers
       ├─ increase (button, out of the tab order)
       └─ decrease (button, out of the tab order)`,
  props: [
    {
      name: 'value',
      type: 'number | null',
      adapts: { ng: 'model: value (two-way), or formControl / ngModel' },
      desc: 'Current value; null is an empty field.',
    },
    {
      name: 'defaultValue',
      type: 'number | null',
      adapts: { ng: 'seed through value' },
      desc: 'Initial value when uncontrolled.',
    },
    {
      name: 'onValueChange',
      type: '(value: number | null) => void',
      adapts: { ng: 'output: valueChange' },
      desc: 'Fires with the committed value (step, Enter or blur).',
    },
    { name: 'min', type: 'number', desc: 'Lowest value; Home goes here.' },
    { name: 'max', type: 'number', desc: 'Highest value; End goes here.' },
    {
      name: 'step',
      type: 'number',
      default: 1,
      desc: 'Step of the arrows and buttons; also the rounding precision.',
    },
    {
      name: 'largeStep',
      type: 'number',
      default: 10,
      desc: 'Step of PageUp/PageDown and Shift+Arrow, in steps.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: false,
      desc: 'Disables the field and the buttons.',
    },
    { name: 'placeholder', type: 'string', desc: 'Shown while empty.' },
    { name: 'name', type: 'string', desc: 'Form field name, on the input.' },
    { name: 'id', type: 'string', desc: 'Id of the input, for a label.' },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'input: class' },
      desc: 'Merged onto the frame.',
    },
  ],
  guidance: {
    summary:
      'A number input with step buttons and the spinbutton keyboard, without the browser spinner.',
    whenToUse: [
      'Enter a count, amount or measure that people adjust in small steps (quantity, size, limit).',
    ],
    whenNotToUse: [
      { text: 'A value picked on a visual range', use: 'slider' },
      {
        text: 'A code or identifier made of digits (zip, card, OTP)',
        use: 'input-otp',
      },
    ],
    rules: [
      'Give it a name: a Label with htmlFor/id, or aria-label.',
      'Typed text commits on Enter or blur, rounded to step and kept inside min/max; invalid text reverts.',
      'Keys: Arrow Up/Down step, PageUp/PageDown and Shift+Arrow take largeStep, Home/End go to min/max.',
      'The step buttons stay out of the tab order (the keyboard uses the arrows) and repeat while held.',
    ],
    example:
      '<NumberField aria-label="Quantity" min={0} max={99} defaultValue={1} />',
  },
  preview: {
    rx: 'inputs-text-numberfield--workbench',
    ng: 'inputs-text-numberfield--workbench',
  },
  tag: { rx: 'NumberField', ng: 'gr-number-field' },
  example: { min: 0, max: 99, step: 1, largeStep: 10, disabled: false },
  figma: { nodeId: null },
});
