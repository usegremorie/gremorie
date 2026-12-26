import type { Meta, StoryObj } from '@storybook/react';
import { FolderIcon, SearchXIcon } from 'lucide-react';

import { Button } from '@gremorie/rx-forms';

import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  type EmptyMediaVariant,
  type EmptyTitleProps,
} from './empty';

type DemoArgs = {
  variant: EmptyMediaVariant;
  as: NonNullable<EmptyTitleProps['as']>;
  title: string;
  description: string;
  primary: boolean;
  secondary: boolean;
  className?: string;
};

/**
 * # Empty
 *
 * What a list, a table or a whole screen shows when there is nothing in it
 * yet: why it is empty and what to do next.
 *
 * ## Anatomy
 *
 * ```text
 * Empty                  centered column, fills the space it is given
 * ├─ EmptyHeader         media, title and description, close together
 * │  ├─ EmptyMedia       optional: an icon, an avatar, an illustration
 * │  ├─ EmptyTitle       a heading, h2 unless `as` says otherwise
 * │  └─ EmptyDescription
 * ├─ EmptyActions        optional: one or two buttons, the main one first
 * └─ EmptyContent        optional: anything else, such as a search field
 * ```
 *
 * ## Props
 *
 * | Component | Prop | Type | Default | Description |
 * | --- | --- | --- | --- | --- |
 * | `EmptyMedia` | `variant` | `"default" \| "icon"` | `"default"` | `icon` puts a glyph on a small tile. |
 * | `EmptyTitle` | `as` | `"h1"` to `"h6"`, `"div"` | `"h2"` | The element to render. |
 * | all | `className` | `string` | — | Extra classes. `border` on `Empty` draws a dashed frame. |
 *
 * ## Variables (design tokens)
 *
 * | Token | Used for |
 * | --- | --- |
 * | `--muted` / `--foreground` | Icon tile |
 * | `--muted-foreground` | Description text |
 * | `--primary` | Links in the description, on hover |
 * | `--border` | The optional frame |
 */
const meta = {
  title: 'Interaction/Feedback/Empty',
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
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
  render: ({
    variant,
    as,
    title,
    description,
    primary,
    secondary,
    className,
  }) => (
    <Empty className={className}>
      <EmptyHeader>
        <EmptyMedia variant={variant}>
          <FolderIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle as={as}>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {(primary || secondary) && (
        <EmptyActions>
          {primary && <Button>Create project</Button>}
          {secondary && <Button variant="outline">Import project</Button>}
        </EmptyActions>
      )}
    </Empty>
  ),
} satisfies Meta<DemoArgs>;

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
export const Outline: Story = { args: { className: 'border' } };

/** A filter that returned nothing: offer to clear it, not to create. */
export const NoResults: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No projects match your filters</EmptyTitle>
        <EmptyDescription>Try removing one of them.</EmptyDescription>
      </EmptyHeader>
      <EmptyActions>
        <Button variant="outline">Clear filters</Button>
      </EmptyActions>
    </Empty>
  ),
};

/** On a narrow screen, actions that do not fit side by side wrap. */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className="flex w-[280px]">
        <Story />
      </div>
    ),
  ],
};
