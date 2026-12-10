import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from './avatar';

/**
 * Avatar — user / entity portrait with image + fallback.
 *
 * Mirrors React `Avatar`. The image-load lifecycle is hand-rolled (no spartan
 * brain equivalent exposes the size/badge/group anatomy): the fallback renders
 * while the source loads and stays on error or missing `src`.
 */
const meta: Meta<Avatar> = {
  title: 'Layout & display/Display/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [
    moduleMetadata({
      imports: [
        Avatar,
        AvatarImage,
        AvatarFallback,
        AvatarBadge,
        AvatarGroup,
        AvatarGroupCount,
      ],
    }),
  ],
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'default', 'lg'] },
  },
};

export default meta;
type Story = StoryObj<Avatar>;

const SRC = 'https://github.com/shadcn.png';

/** Workbench — image with an initials fallback at the chosen size. */
export const Workbench: Story = {
  args: { size: 'default' },
  render: (args) => ({
    props: args,
    template: `
      <gr-avatar [size]="size">
        <gr-avatar-image src="${SRC}" alt="User avatar" />
        <gr-avatar-fallback>CN</gr-avatar-fallback>
      </gr-avatar>
    `,
  }),
};

/** No image — the fallback initials render directly. */
export const Fallback: Story = {
  render: () => ({
    template: `
      <gr-avatar>
        <gr-avatar-fallback>BK</gr-avatar-fallback>
      </gr-avatar>
    `,
  }),
};

/** The three built-in sizes. */
export const Sizes: Story = {
  render: () => ({
    template: `
      <div class="flex items-end gap-4">
        <gr-avatar size="sm"><gr-avatar-image src="${SRC}" alt="User avatar" /><gr-avatar-fallback>CN</gr-avatar-fallback></gr-avatar>
        <gr-avatar size="default"><gr-avatar-image src="${SRC}" alt="User avatar" /><gr-avatar-fallback>CN</gr-avatar-fallback></gr-avatar>
        <gr-avatar size="lg"><gr-avatar-image src="${SRC}" alt="User avatar" /><gr-avatar-fallback>CN</gr-avatar-fallback></gr-avatar>
      </div>
    `,
  }),
};

/** With a status badge anchored to the corner. */
export const WithBadge: Story = {
  render: () => ({
    template: `
      <gr-avatar size="lg">
        <gr-avatar-image src="${SRC}" alt="User avatar" />
        <gr-avatar-fallback>CN</gr-avatar-fallback>
        <gr-avatar-badge class="bg-success">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
        </gr-avatar-badge>
      </gr-avatar>
    `,
  }),
};

const PEOPLE = [
  'Ana Souza',
  'Bruno Lima',
  'Carla Dias',
  'Diego Rocha',
  'Elisa Prado',
  'Felipe Moura',
];
const initialsOf = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');
const fallback = (name: string) =>
  `<gr-avatar><gr-avatar-fallback seed="${name}">${initialsOf(name)}</gr-avatar-fallback></gr-avatar>`;

/** A stacked group with an overflow count. */
export const Group: Story = {
  render: () => ({
    template: `
      <gr-avatar-group>
        ${PEOPLE.slice(0, 3).map(fallback).join('')}
        <gr-avatar-group-count>+5</gr-avatar-group-count>
      </gr-avatar-group>
    `,
  }),
};

/**
 * Colored initials (default): the hue comes from `seed`. In an app pass the
 * user id, so the color survives a name change; here the name stands in for it,
 * so the same person has the same color alone and in a group.
 */
export const ColoredInitials: Story = {
  render: () => ({
    template: `
      <div class="flex flex-col gap-4">
        <div class="flex gap-2">${PEOPLE.map(fallback).join('')}</div>
        <gr-avatar-group>
          ${PEOPLE.slice(0, 4).map(fallback).join('')}
          <gr-avatar-group-count>+2</gr-avatar-group-count>
        </gr-avatar-group>
      </div>
    `,
  }),
};

/** Every `color`: the eight decorative hues, then `neutral`. */
export const Palette: Story = {
  render: () => ({
    template: `
      <div class="flex flex-wrap gap-2">
        ${[
          'red',
          'orange',
          'amber',
          'green',
          'teal',
          'blue',
          'violet',
          'pink',
          'neutral',
        ]
          .map(
            (color) =>
              `<gr-avatar size="lg"><gr-avatar-fallback color="${color}" title="${color}">${color.slice(0, 2).toUpperCase()}</gr-avatar-fallback></gr-avatar>`,
          )
          .join('')}
      </div>
    `,
  }),
};
