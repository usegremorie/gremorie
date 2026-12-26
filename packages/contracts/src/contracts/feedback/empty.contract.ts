import { defineContract } from '../../types';

/**
 * Empty - what a list, a table or a whole screen shows when there is nothing
 * in it yet: why it is empty and what to do next.
 * React: `@gremorie/rx-feedback`. Angular: `@gremorie/ng-feedback`.
 */
export const empty = defineContract({
  name: 'empty',
  category: 'feedback',
  status: 'stable',
  anatomy: `
    <empty>                  (centered column; fills the space it is given)
    ├─ empty-header
    │  ├─ empty-media        (optional: icon, avatar, illustration)
    │  ├─ empty-title        (heading, h2 by default)
    │  └─ empty-description
    ├─ empty-actions         (optional: one or two buttons, the main one first)
    └─ empty-content         (optional: anything else, such as a search field)`,
  props: [
    {
      name: 'variant',
      type: "'default' | 'icon'",
      default: 'default',
      options: ['default', 'icon'],
      desc: 'EmptyMedia: icon puts a glyph on a small tile, default leaves the media as it is.',
    },
    {
      name: 'as',
      type: "'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div'",
      default: 'h2',
      options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div'],
      desc: 'EmptyTitle: the element to render, so the title fits the heading order of the page.',
    },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'input: class' },
      desc: 'Merged onto each sub-component. Add border on Empty for a dashed frame.',
    },
  ],
  guidance: {
    summary:
      'What a list, a table or a screen shows when there is nothing in it: why it is empty and what to do next.',
    whenToUse: [
      'A list, table, board or screen with no data yet.',
      'A search or a filter that returned nothing.',
    ],
    whenNotToUse: [
      { text: 'The data is still loading', use: 'skeleton' },
      { text: 'Something failed and the person must know why', use: 'alert' },
      { text: 'A chat with no messages yet', use: 'conversation' },
    ],
    rules: [
      'Pick the title level with as, so it follows the heading above it. The look does not change.',
      'One or two actions, the main one first; the second one uses a quieter Button variant.',
      'Say what is missing in the title and what to do in the description, one sentence.',
      'No data yet and no results are different states: offer to create in the first, to clear the filters in the second.',
      'The icon is decoration: hide it from screen readers.',
    ],
    example:
      '<empty><empty-header><empty-media variant="icon"><FolderIcon /></empty-media><empty-title as="h3">No projects yet</empty-title><empty-description>Create your first one to get started.</empty-description></empty-header><empty-actions><button>Create project</button></empty-actions></empty>',
  },
  preview: {
    rx: 'interaction-feedback-empty--workbench',
    ng: 'interaction-feedback-empty--workbench',
  },
  tag: { rx: 'Empty', ng: 'gr-empty' },
  example: { variant: 'icon', as: 'h2' },
  demo: [
    {
      name: 'title',
      type: 'string',
      default: 'No projects yet',
      desc: 'Composition demo: the title text.',
    },
    {
      name: 'primary',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: the main action.',
    },
    {
      name: 'secondary',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: a second, quieter action.',
    },
  ],
  figma: { nodeId: null },
});
