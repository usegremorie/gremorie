import type { Meta, StoryObj } from '@storybook/react';
import { PlusIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { Fab } from './fab';

/**
 * # Fab
 *
 * The floating action button: the one main action of a phone screen, in the
 * bottom corner, within thumb reach. Beside a Tab Bar, pass it as the bar's
 * `action` with `position="static"`.
 *
 * ## Anatomy
 *
 * ```text
 * Fab                   button (or link), fixed to the corner, safe-area aware
 * └─ icon               a spinner while busy
 * ```
 *
 * ## Props
 *
 * | Prop | Type | Default | Description |
 * | --- | --- | --- | --- |
 * | `label` | `string` | — | Required. The accessible name. |
 * | `icon` | `ElementType` | — | Required. Icon component. |
 * | `position` | `"fixed" \| "static"` | `"fixed"` | Docked to the corner, or placed by the parent. |
 * | `busy` | `boolean` | `false` | Spinner; keeps focus, ignores presses. |
 * | `disabled` | `boolean` | `false` | Disables the button. |
 * | `asChild` | `boolean` | `false` | Render the child (a router link). |
 *
 * ## Variables (design tokens)
 *
 * | Token | Used for |
 * | --- | --- |
 * | `--primary`, `--primary-foreground` | Fill and icon |
 * | `--ring` | Focus ring |
 * | `--duration-fast`, `--ease-standard` | Hover and press |
 */
const meta = {
  title: 'Inputs/Buttons/Fab',
  component: Fab,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    label: 'New note',
    icon: PlusIcon,
    position: 'fixed',
    busy: false,
    disabled: false,
  },
  argTypes: {
    position: { control: 'inline-radio', options: ['fixed', 'static'] },
    icon: { control: false },
  },
} satisfies Meta<typeof Fab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A phone-sized frame so the fixed button sits inside the story. */
function Phone({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-[560px] w-[375px] overflow-hidden rounded-[2.5rem] border border-border bg-background">
      <div className="space-y-3 p-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-20 rounded-xl bg-muted" />
        ))}
      </div>
      {children}
    </div>
  );
}

/**
 * Workbench preset: a "New note" button in the corner of a 375px phone frame.
 * The IDENTICAL use case as the Angular `Workbench` story.
 */
export const Workbench: Story = {
  render: (args) => (
    <Phone>
      <Fab
        {...args}
        className={args.position === 'fixed' ? 'absolute' : undefined}
      />
    </Phone>
  ),
};

/** The action is running: a spinner, focus stays, presses are ignored. */
export const Busy: Story = { args: { position: 'static', busy: true } };

/** Not available now. */
export const Disabled: Story = { args: { position: 'static', disabled: true } };

/** A link that looks and sits like the button. */
export const AsLink: Story = {
  args: { position: 'static', asChild: true, children: <a href="#new" /> },
};
