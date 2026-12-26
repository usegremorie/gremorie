import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import { Button } from '@gremorie/ng-core';

import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  type EmptyMediaVariant,
  type EmptyTitleElement,
} from './empty';

type DemoArgs = {
  variant: EmptyMediaVariant;
  as: EmptyTitleElement;
  title: string;
  description: string;
  primary: boolean;
  secondary: boolean;
  class?: string;
  wrapper?: string;
};

const SVG = (paths: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const FOLDER = SVG(
  '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
);
const SEARCH_X = SVG(
  '<path d="m13.5 8.5-5 5"/><path d="m8.5 8.5 5 5"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
);

/**
 * # Empty
 *
 * What a list, a table or a whole screen shows when there is nothing in it
 * yet: why it is empty and what to do next. Mirrors React `Empty`.
 *
 * ## Anatomy
 *
 * ```text
 * gr-empty                  centered column, fills the space it is given
 * ├─ gr-empty-header        media, title and description, close together
 * │  ├─ gr-empty-media      optional: an icon, an avatar, an illustration
 * │  ├─ gr-empty-title      a heading, h2 unless `as` says otherwise
 * │  └─ gr-empty-description
 * ├─ gr-empty-actions       optional: one or two buttons, the main one first
 * └─ gr-empty-content       optional: anything else, such as a search field
 * ```
 */
const meta: Meta<DemoArgs> = {
  title: 'Interaction/Feedback/Empty',
  component: Empty,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [
    moduleMetadata({
      imports: [
        Button,
        Empty,
        EmptyActions,
        EmptyDescription,
        EmptyHeader,
        EmptyMedia,
        EmptyTitle,
      ],
    }),
  ],
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'icon'] },
    as: {
      control: 'select',
      options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div'],
    },
  },
  args: {
    variant: 'icon',
    as: 'h2',
    title: 'No projects yet',
    description: 'Create your first project to invite people and share files.',
    primary: true,
    secondary: true,
  },
  render: ({ as, class: className, wrapper, ...args }) => ({
    // `as` and `class` are reserved in templates.
    props: {
      ...args,
      tag: as,
      extra: className ?? '',
      wrapper: wrapper ?? 'block',
    },
    template: `
      <div [class]="wrapper">
        <gr-empty [class]="extra">
          <gr-empty-header>
            <gr-empty-media [variant]="variant">${FOLDER}</gr-empty-media>
            <gr-empty-title [as]="tag">{{ title }}</gr-empty-title>
            <gr-empty-description>{{ description }}</gr-empty-description>
          </gr-empty-header>
          @if (primary || secondary) {
            <gr-empty-actions>
              @if (primary) {
                <ai-button>Create project</ai-button>
              }
              @if (secondary) {
                <ai-button variant="outline">Import project</ai-button>
              }
            </gr-empty-actions>
          }
        </gr-empty>
      </div>
    `,
  }),
};

export default meta;
type Story = StoryObj<DemoArgs>;

/** Workbench: icon, title, description and two actions. */
export const Workbench: Story = {};

/** One action is enough most of the time. */
export const OneAction: Story = { args: { secondary: false } };

/** Text only, when there is nothing the person can do about it. */
export const NoActions: Story = {
  args: {
    title: 'No activity today',
    description: 'What your team does shows up here.',
    primary: false,
    secondary: false,
  },
};

/** A dashed frame marks where the content will be. */
export const Outline: Story = { args: { class: 'border' } };

/** A filter that returned nothing: offer to clear it, not to create. */
export const NoResults: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <gr-empty>
        <gr-empty-header>
          <gr-empty-media variant="icon">${SEARCH_X}</gr-empty-media>
          <gr-empty-title>No projects match your filters</gr-empty-title>
          <gr-empty-description>Try removing one of them.</gr-empty-description>
        </gr-empty-header>
        <gr-empty-actions>
          <ai-button variant="outline">Clear filters</ai-button>
        </gr-empty-actions>
      </gr-empty>
    `,
  }),
};

/** On a narrow screen, actions that do not fit side by side wrap. */
export const Narrow: Story = { args: { wrapper: 'flex w-[280px]' } };
