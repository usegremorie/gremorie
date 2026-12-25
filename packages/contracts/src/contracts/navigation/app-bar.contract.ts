import { defineContract } from '../../types';

/**
 * AppBar - the top of a phone screen: its title, the way back and its actions,
 * with an optional large title that shrinks on scroll.
 * React: `@gremorie/rx-navigation`. Angular: `@gremorie/ng-navigation`.
 */
export const appBar = defineContract({
  name: 'app-bar',
  category: 'navigation',
  status: 'stable',
  anatomy: `
    <app-bar>                (header; sticky top, safe-area aware)
    ├─ app-bar-back          (optional: link or button, 44px target)
    ├─ app-bar-start         (optional: logo, avatar, menu button)
    ├─ app-bar-title         (the screen's h1; truncates)
    └─ app-bar-actions       (optional: one to three actions)`,
  props: [
    {
      name: 'large',
      type: 'boolean',
      default: false,
      desc: 'AppBar: start with a large title that shrinks as the content scrolls.',
    },
    {
      name: 'collapseAt',
      type: 'number',
      default: 24,
      desc: 'AppBar: scroll offset, in pixels, past which the large title shrinks.',
    },
    {
      name: 'expandAt',
      type: 'number',
      default: 8,
      desc: 'AppBar: scroll offset, in pixels, under which it grows back.',
    },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'input: class' },
      desc: 'Merged onto each sub-component.',
    },
  ],
  guidance: {
    summary:
      'The top of a phone screen: where you are, the way back and the actions of the screen.',
    whenToUse: [
      'Every screen of a mobile app: large on the top-level ones, with a back button on the inner ones.',
    ],
    whenNotToUse: [
      { text: 'Moving between the main sections of the app', use: 'tab-bar' },
      { text: 'The path to a page on wide screens', use: 'breadcrumb' },
      { text: 'The one main action of the screen', use: 'fab' },
    ],
    rules: [
      'Make it the first child of the page or of the scrolling area; an ancestor with overflow hidden stops it from sticking.',
      'The title is the h1 of the page. If the page already has one, pass as="div" (or h2).',
      'One to three actions; icon-only actions need an accessible name.',
      'Keep collapseAt above expandAt, so the title does not flicker around one point.',
    ],
    example:
      '<app-bar large><app-bar-title>Notes</app-bar-title><app-bar-actions><button aria-label="Search" /></app-bar-actions></app-bar>',
  },
  preview: {
    rx: 'interaction-navigation-app-bar--workbench',
    ng: 'interaction-navigation-app-bar--workbench',
  },
  tag: { rx: 'AppBar', ng: 'gr-app-bar' },
  example: { large: true, collapseAt: 24, expandAt: 8 },
  demo: [
    {
      name: 'title',
      type: 'string',
      default: 'Notes',
      desc: 'Composition demo: the title text.',
    },
    {
      name: 'back',
      type: 'boolean',
      default: false,
      desc: 'Composition demo toggle: a back button before the title.',
    },
    {
      name: 'actions',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: two actions after the title.',
    },
  ],
  figma: { nodeId: null },
});
