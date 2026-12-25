import type { Meta, StoryObj } from '@storybook/react';
import { EllipsisIcon, SearchIcon } from 'lucide-react';

import { Button } from '@gremorie/rx-forms';

import {
  AppBar,
  AppBarActions,
  AppBarBack,
  AppBarTitle,
  type AppBarProps,
} from './app-bar';

type DemoProps = AppBarProps & {
  title?: string;
  back?: boolean;
  actions?: boolean;
  iconsOnly?: boolean;
};

/** Coloured content, so the translucent bar has something to show through. */
const TILES = [
  'bg-(--chart-1)',
  'bg-(--chart-2)',
  'bg-(--chart-3)',
  'bg-(--chart-4)',
  'bg-(--chart-5)',
];

/** A phone-sized scrolling frame: the bar follows its scroll. */
function Demo({
  title = 'Notes',
  back = false,
  actions = true,
  iconsOnly = false,
  ...args
}: DemoProps) {
  return (
    <div
      className="h-[560px] w-[375px] overflow-y-auto rounded-[2.5rem] border border-border bg-background"
      data-testid="phone"
      tabIndex={0}
    >
      <AppBar {...args}>
        {back ? <AppBarBack label="Back to folders" /> : null}
        <AppBarTitle className={iconsOnly ? 'sr-only' : undefined}>
          {title}
        </AppBarTitle>
        {actions ? (
          <AppBarActions>
            <Button aria-label="Search" size="icon-lg" variant="ghost">
              <SearchIcon />
            </Button>
            <Button aria-label="More" size="icon-lg" variant="ghost">
              <EllipsisIcon />
            </Button>
          </AppBarActions>
        ) : null}
      </AppBar>
      <div className="space-y-3 px-4 pb-6">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className={`h-20 rounded-xl ${TILES[i % 5]}`} />
        ))}
      </div>
    </div>
  );
}

/**
 * # App Bar
 *
 * The top of a phone screen: its title, the way back and its actions. With
 * `large`, the title starts big and shrinks as the content scrolls; the
 * content never moves.
 *
 * ## Anatomy
 *
 * ```text
 * AppBar                header, sticky to the top, safe-area aware
 * ├─ AppBarBack         optional: back to the previous screen
 * ├─ AppBarStart        optional: a logo, an avatar, a menu button
 * ├─ AppBarTitle        the screen's name, its h1
 * └─ AppBarActions      optional: one to three actions
 * ```
 *
 * ## Props
 *
 * | Prop | Type | Default | Description |
 * | --- | --- | --- | --- |
 * | `large` | `boolean` | `false` | Large title that shrinks on scroll. |
 * | `collapseAt` | `number` | `24` | Offset past which it shrinks. |
 * | `expandAt` | `number` | `8` | Offset under which it grows back. |
 *
 * ## Variables (design tokens)
 *
 * | Token | Used for |
 * | --- | --- |
 * | `--surface-opacity`, `--surface-backdrop` | Translucent bar |
 * | `--border` | Line under the bar once scrolled |
 * | `--duration-normal`, `--ease-standard` | Shrinking |
 */
const meta: Meta<DemoProps> = {
  title: 'Interaction/Navigation/App Bar',
  component: AppBar,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: {
    large: true,
    collapseAt: 24,
    expandAt: 8,
    title: 'Notes',
    back: false,
    actions: true,
  },
  render: (args) => <Demo {...args} />,
};

export default meta;
type Story = StoryObj<DemoProps>;

/**
 * Workbench preset: a large "Notes" title with two actions, in a scrolling
 * 375px phone frame. The IDENTICAL use case as the Angular `Workbench` story.
 */
export const Workbench: Story = {};

/** An inner screen: back button, and a smaller title to make room for it. */
export const WithBack: Story = { args: { back: true, title: 'Travel' } };

/** The compact bar at all times. */
export const Compact: Story = {
  args: { large: false, back: true, title: 'Travel' },
};

/** Title alone. */
export const NoActions: Story = { args: { actions: false } };

/** A long title is cut with an ellipsis; the actions keep their size. */
export const LongTitle: Story = {
  args: { back: true, title: 'Everything to pack for the winter trip' },
};

/** Icons only: the title stays as the page's h1, for screen readers. */
export const IconsOnly: Story = {
  args: { large: false, back: true, title: 'Photo', iconsOnly: true },
};
