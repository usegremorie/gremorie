import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import { Button } from '@gremorie/ng-core';

import {
  AppBar,
  AppBarActions,
  AppBarBack,
  AppBarStart,
  AppBarTitle,
} from './app-bar';

type DemoArgs = {
  large: boolean;
  collapseAt: number;
  expandAt: number;
  title: string;
  back: boolean;
  actions: boolean;
  iconsOnly?: boolean;
};

const SVG = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const SEARCH = SVG(
  '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
);
const MORE = SVG(
  '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
);

/** Coloured content, so the translucent bar has something to show through. */
const TILES = [
  'bg-(--chart-1)',
  'bg-(--chart-2)',
  'bg-(--chart-3)',
  'bg-(--chart-4)',
  'bg-(--chart-5)',
];

/**
 * # App Bar
 *
 * The top of a phone screen: its title, the way back and its actions. With
 * `large`, the title starts big and shrinks as the content scrolls; the
 * content never moves. Mirrors React `AppBar`.
 *
 * Anatomy: `gr-app-bar` (header) → `a[gr-app-bar-back]` or
 * `button[gr-app-bar-back]`, `gr-app-bar-start`, `gr-app-bar-title` (h1) and
 * `gr-app-bar-actions`.
 */
const meta: Meta<DemoArgs> = {
  title: 'Interaction/Navigation/App Bar',
  component: AppBar,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    moduleMetadata({
      imports: [
        AppBar,
        AppBarActions,
        AppBarBack,
        AppBarStart,
        AppBarTitle,
        Button,
      ],
    }),
  ],
  args: {
    large: true,
    collapseAt: 24,
    expandAt: 8,
    title: 'Notes',
    back: false,
    actions: true,
  },
  render: (args) => ({
    props: {
      iconsOnly: false,
      ...args,
      tiles: TILES,
      rows: Array.from({ length: 12 }, (_, i) => i),
    },
    template: `
      <div class="h-[560px] w-[375px] overflow-y-auto rounded-[2.5rem] border border-border bg-background" data-testid="phone" tabindex="0">
        <gr-app-bar [large]="large" [collapseAt]="collapseAt" [expandAt]="expandAt">
          @if (back) {
            <button gr-app-bar-back label="Back to folders"></button>
          }
          <gr-app-bar-title [class]="iconsOnly ? 'sr-only' : ''">{{ title }}</gr-app-bar-title>
          @if (actions) {
            <gr-app-bar-actions>
              <ai-button ariaLabel="Search" size="icon" variant="ghost" class="size-10">${SEARCH}</ai-button>
              <ai-button ariaLabel="More" size="icon" variant="ghost" class="size-10">${MORE}</ai-button>
            </gr-app-bar-actions>
          }
        </gr-app-bar>
        <div class="space-y-3 px-4 pb-6">
          @for (row of rows; track row) {
            <div class="h-20 rounded-xl" [class]="tiles[row % 5]"></div>
          }
        </div>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<DemoArgs>;

/**
 * Workbench preset: a large "Notes" title with two actions, in a scrolling
 * 375px phone frame. The IDENTICAL use case as the React `Workbench` story.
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
