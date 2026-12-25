import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import { Fab } from './fab';

/**
 * # Fab
 *
 * The floating action button: the one main action of a phone screen, in the
 * bottom corner, within thumb reach. Mirrors React `Fab`.
 *
 * An attribute on a native element: `<button gr-fab label="…">` or
 * `<a gr-fab label="…" routerLink="…">`. The icon is projected as content.
 * Beside a Tab Bar, add `grTabBarAction` and `position="static"`.
 */
const meta: Meta<Fab> = {
  title: 'Inputs/Buttons/Fab',
  component: Fab,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [moduleMetadata({ imports: [Fab] })],
  args: { label: 'New note', position: 'fixed', busy: false, disabled: false },
  argTypes: {
    position: { control: 'inline-radio', options: ['fixed', 'static'] },
  },
};

export default meta;
type Story = StoryObj<Fab>;

const PLUS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`;

const BINDINGS =
  '[label]="label" [position]="position" [busy]="busy" [disabled]="disabled"';

const button: Story['render'] = (args) => ({
  props: args,
  template: `<button gr-fab ${BINDINGS}>${PLUS}</button>`,
});

/**
 * Workbench preset: a "New note" button in the corner of a 375px phone frame.
 * The IDENTICAL use case as the React `Workbench` story.
 */
export const Workbench: Story = {
  render: (args) => ({
    props: args,
    template: `
      <div class="relative h-[560px] w-[375px] overflow-hidden rounded-[2.5rem] border border-border bg-background">
        <div class="space-y-3 p-6">
          <div class="h-20 rounded-xl bg-muted"></div>
          <div class="h-20 rounded-xl bg-muted"></div>
          <div class="h-20 rounded-xl bg-muted"></div>
          <div class="h-20 rounded-xl bg-muted"></div>
          <div class="h-20 rounded-xl bg-muted"></div>
          <div class="h-20 rounded-xl bg-muted"></div>
        </div>
        <button gr-fab ${BINDINGS} [class]="position === 'fixed' ? 'absolute' : ''">${PLUS}</button>
      </div>
    `,
  }),
};

/** The action is running: a spinner, focus stays, presses are ignored. */
export const Busy: Story = {
  args: { position: 'static', busy: true },
  render: button,
};

/** Not available now. */
export const Disabled: Story = {
  args: { position: 'static', disabled: true },
  render: button,
};

/** A link that looks and sits like the button. */
export const AsLink: Story = {
  args: { position: 'static' },
  render: (args) => ({
    props: args,
    template: `<a gr-fab href="#new" ${BINDINGS}>${PLUS}</a>`,
  }),
};
