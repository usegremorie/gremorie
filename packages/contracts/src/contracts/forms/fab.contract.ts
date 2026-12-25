import { defineContract } from '../../types';

/**
 * Fab - the floating action button: the one main action of a phone screen.
 * React: `@gremorie/rx-forms`. Angular: `@gremorie/ng-forms`.
 */
export const fab = defineContract({
  name: 'fab',
  category: 'forms',
  status: 'stable',
  anatomy: `
    <button fab label="…">   (or a link; fixed to the bottom corner, safe-area aware)
    └─ icon                  (a spinner while busy)`,
  props: [
    {
      name: 'label',
      type: 'string',
      required: true,
      desc: 'What the button does. Its accessible name, since only the icon shows.',
    },
    {
      name: 'icon',
      type: 'ElementType',
      required: true,
      adapts: { ng: 'projected content (an inline svg or an icon component)' },
      desc: 'The icon, 24px.',
    },
    {
      name: 'position',
      type: 'string',
      default: 'fixed',
      options: ['fixed', 'static'],
      desc: 'Docked to the viewport corner, or placed by the parent (the action of a TabBar).',
    },
    {
      name: 'busy',
      type: 'boolean',
      default: false,
      desc: 'The action is running: shows a spinner, keeps focus and ignores presses.',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: false,
      desc: 'Disables the button. It still takes the tap, so nothing under it is pressed.',
    },
    {
      name: 'asChild',
      type: 'boolean',
      default: false,
      adapts: { ng: 'use the attribute on a link: a[gr-fab]' },
      desc: 'Render the child element (a router link) instead of a button.',
    },
    {
      name: 'children',
      type: 'ReactNode',
      adapts: { ng: 'the native host element' },
      desc: 'The element to render when asChild.',
    },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'input: class' },
      desc: 'Merged onto the button. Pass "absolute" to keep it inside a positioned frame.',
    },
  ],
  guidance: {
    summary:
      'The one main action of a phone screen, floating in the bottom corner within thumb reach.',
    whenToUse: [
      'A screen has one action people come for: new note, compose, scan.',
      'Beside a TabBar, as its action.',
    ],
    whenNotToUse: [
      { text: 'An action inside the page or a form', use: 'button' },
      { text: 'A destination of the app', use: 'tab-bar' },
      { text: 'Secondary actions of the screen', use: 'app-bar' },
    ],
    rules: [
      'One per screen, for its main action.',
      'The label is required and says what happens ("New note", not "Add").',
      'Beside a TabBar use position="static" and pass it as the bar action.',
      'Leave room under the content so the last row can scroll clear of it.',
    ],
    example: '<fab label="New note" icon="plus" />',
  },
  preview: {
    rx: 'inputs-buttons-fab--workbench',
    ng: 'inputs-buttons-fab--workbench',
  },
  tag: { rx: 'Fab', ng: 'button[gr-fab]' },
  example: {
    label: 'New note',
    position: 'fixed',
    busy: false,
    disabled: false,
  },
  figma: { nodeId: null },
});
