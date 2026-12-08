import { defineContract } from '../../types';

/**
 * AvatarGroup - an overlapping row of people with an interactive trailing
 * element. React: `@gremorie/rx-display`. Angular: `@gremorie/ng-display`.
 * The overflow rule (number, pill, cap, compact format, accessible name) is
 * shared through `@gremorie/headless/avatar-group`.
 */
export const avatarGroup = defineContract({
  name: 'avatar-group',
  category: 'display',
  status: 'stable',
  anatomy: `
    <avatar-group> (role=group, needs aria-label; data-animated)
    ├─ avatar ...            (not focusable)
    ├─ avatar-group-item     (focusable button or link, needs a name; hover card trigger)
    │  └─ avatar
    ├─ avatar-group-action   (button: +N, pill, 99+ or icon; trigger of any overlay)
    └─ avatar-group-count    (static chip; used when the whole group is one trigger, e.g. mobile)`,
  props: [
    {
      name: 'animated',
      type: 'boolean',
      default: true,
      desc: 'AvatarGroup: lifts the hovered, focused or open member in front of the group. Reduced motion keeps only the stacking.',
    },
    {
      name: 'count',
      type: 'number',
      desc: 'AvatarGroupAction / AvatarGroupCount: how many people are not shown. 0 or missing shows the icon.',
    },
    {
      name: 'overflow',
      type: "'auto' | 'cap' | 'icon'",
      default: 'auto',
      options: ['auto', 'cap', 'icon'],
      desc: 'AvatarGroupAction / AvatarGroupCount: auto shows the number (circle up to 99, then a pill, compact from 1000); cap shows `${cap}+` in a pill past cap; icon shows the ellipsis.',
    },
    {
      name: 'cap',
      type: 'number',
      default: 99,
      desc: 'AvatarGroupAction / AvatarGroupCount: highest number before overflow="cap" switches to `${cap}+`.',
    },
    {
      name: 'locale',
      type: 'string',
      desc: 'AvatarGroupAction / AvatarGroupCount: BCP 47 locale for the compact number (+12K, +12 mil).',
    },
    {
      name: 'href',
      type: 'string',
      adapts: {
        rx: 'or asChild for router links',
        ng: 'use <a gr-avatar-group-item href>',
      },
      desc: 'AvatarGroupItem: renders the member as a link.',
    },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'host class' },
      desc: 'Merged onto the part.',
    },
  ],
  guidance: {
    summary:
      'An overlapping row of people whose members and trailing button open the overlay you compose: a hover card per person, a searchable list, or a bottom sheet on mobile.',
    whenToUse: [
      'Show who is part of something (speakers, collaborators, assignees) in little space.',
      'Let people preview a member (hover card) or browse everyone (popover with Command, drawer on mobile).',
    ],
    whenNotToUse: [
      { text: 'A single person', use: 'avatar' },
      { text: 'A full list people must read or act on', use: 'item' },
    ],
    rules: [
      'Give the group an aria-label (e.g. "Speakers"); it renders role="group".',
      'As a filter, make each AvatarGroupItem a toggle with aria-pressed; a selected member stays in front with the primary ring.',
      'Size comes from the Avatars (size="sm" | "default" | "lg"); items, the trailing button and the count follow it.',
      'Only AvatarGroupItem is focusable, and it needs a name (aria-label or the person name). A bare Avatar in the group never takes focus.',
      'The hover card is a complement: it does not open on touch and screen readers do not read it. Put the name in the label; on touch use a link, a popover or the mobile pattern.',
      'Direct children must be Avatar, AvatarGroupItem, AvatarGroupAction, AvatarGroupCount, or an overlay root/trigger composed onto them. Any other wrapper breaks the overlap.',
      'AvatarGroupAction is a real button: compose it as the trigger of HoverCard, Popover, DropdownMenu or Drawer (asChild in React, grPopoverTrigger / grHoverCardTriggerFor in Angular).',
      'Mobile: wrap the whole group in one button that opens a Drawer, and use only Avatar + AvatarGroupCount inside it, never Item or Action (no button inside a button).',
      'The default accessible name of the action is English ("+5 more people"); pass a translated aria-label.',
    ],
    example: `// React
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupAction, AvatarGroupItem } from '@gremorie/rx-display';
import { HoverCard, HoverCardContent, HoverCardTrigger, Popover, PopoverContent, PopoverTrigger } from '@gremorie/rx-overlays';

<AvatarGroup aria-label="Speakers">
  <HoverCard>
    <HoverCardTrigger asChild>
      <AvatarGroupItem aria-label="Evan You">
        <Avatar><AvatarFallback>EY</AvatarFallback></Avatar>
      </AvatarGroupItem>
    </HoverCardTrigger>
    <HoverCardContent>Evan You · Vue.js & Vite creator</HoverCardContent>
  </HoverCard>
  <Popover>
    <PopoverTrigger asChild>
      <AvatarGroupAction count={128} />
    </PopoverTrigger>
    <PopoverContent className="p-0">{/* Command with the people */}</PopoverContent>
  </Popover>
</AvatarGroup>

<!-- Angular: imports AvatarGroup, AvatarGroupItem, AvatarGroupAction, Avatar, AvatarFallback (@gremorie/ng-display)
     and HoverCard, HoverCardContent, HoverCardTriggerFor, Popover, PopoverContent, PopoverTriggerDirective (@gremorie/ng-overlays) -->
<gr-avatar-group aria-label="Speakers">
  <gr-hover-card>
    <button gr-avatar-group-item aria-label="Evan You" [grHoverCardTriggerFor]="card">
      <gr-avatar><gr-avatar-fallback>EY</gr-avatar-fallback></gr-avatar>
    </button>
    <ng-template #card brnHoverCardContent><gr-hover-card-content>Evan You</gr-hover-card-content></ng-template>
  </gr-hover-card>
  <gr-popover>
    <button gr-avatar-group-action grPopoverTrigger [count]="128"></button>
    <ng-template brnPopoverContent><gr-popover-content class="p-0">...</gr-popover-content></ng-template>
  </gr-popover>
</gr-avatar-group>`,
  },
  preview: {
    rx: 'layout-display-display-avatargroup--workbench',
    ng: 'layout-display-display-avatargroup--workbench',
  },
  tag: { rx: 'AvatarGroup', ng: 'gr-avatar-group' },
  example: {
    animated: true,
    count: 8,
    overflow: 'auto',
    cap: 99,
  },
  demo: [
    {
      name: 'size',
      type: 'string',
      default: 'default',
      options: ['sm', 'default', 'lg'],
      desc: 'Composition demo: the size set on each Avatar (24 / 32 / 40px); items, the trailing button and the count follow it.',
    },
    {
      name: 'filter',
      type: 'boolean',
      default: false,
      desc: 'Composition demo toggle: members are filter toggles (aria-pressed); a selected member stays in front with the primary ring.',
    },
    {
      name: 'photos',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: off drops the photos so the members show their colored initials (AvatarFallback color="auto", seeded with the name).',
    },
    {
      name: 'layout',
      type: 'string',
      default: 'desktop',
      options: ['desktop', 'mobile'],
      desc: 'Composition demo: desktop (hover cards + trailing button) or mobile (whole group opens a bottom sheet).',
    },
    {
      name: 'trailing',
      type: 'string',
      default: 'count',
      options: ['count', 'icon', 'arrow', 'none'],
      desc: 'Composition demo: what the trailing button shows (the arrow is custom content).',
    },
    {
      name: 'opens',
      type: 'string',
      default: 'command',
      options: ['command', 'hover-card', 'none'],
      desc: 'Composition demo: what the trailing button opens.',
    },
    {
      name: 'hoverCards',
      type: 'boolean',
      default: true,
      desc: 'Composition demo toggle: a hover card on each member.',
    },
    {
      name: 'media',
      type: 'string',
      default: 'image',
      options: ['image', 'icon', 'none'],
      desc: 'Composition demo: the media slot on the right of the hover card.',
    },
  ],
  figma: { nodeId: null },
});
