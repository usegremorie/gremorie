import { signal } from '@angular/core';
import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import {
  BrnDrawerContent,
  BrnHoverCardContent,
  BrnPopoverContent,
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTriggerFor,
  Popover,
  PopoverContent,
  PopoverTriggerDirective,
} from '@gremorie/ng-overlays';

import { FeaturedIcon } from '../featured-icon/featured-icon';
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '../item/item';
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
  AvatarGroupCount,
  type AvatarGroupOverflow,
  AvatarGroupItem,
  AvatarImage,
} from './avatar';

/**
 * AvatarGroup - an overlapping row of people. Mirrors React `AvatarGroup`.
 * Members lift in front of the group on hover, focus or while their overlay is
 * open. The trailing `button[gr-avatar-group-action]` shows the people left
 * out and opens what you compose around it with the `gr` trigger directives
 * from `@gremorie/ng-overlays`.
 */
const meta: Meta<AvatarGroup> = {
  title: 'Layout & display/Display/AvatarGroup',
  component: AvatarGroup,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    moduleMetadata({
      imports: [
        Avatar,
        AvatarImage,
        AvatarFallback,
        AvatarGroup,
        AvatarGroupItem,
        AvatarGroupAction,
        AvatarGroupCount,
        Item,
        ItemContent,
        ItemTitle,
        ItemDescription,
        ItemMedia,
        FeaturedIcon,
        HoverCard,
        HoverCardContent,
        HoverCardTriggerFor,
        BrnHoverCardContent,
        Popover,
        PopoverContent,
        PopoverTriggerDirective,
        BrnPopoverContent,
        BrnDrawerContent,
        Command,
        CommandInput,
        CommandList,
        CommandEmpty,
        CommandGroup,
        CommandItem,
        Drawer,
        DrawerTrigger,
        DrawerContent,
        DrawerHeader,
        DrawerTitle,
        DrawerDescription,
      ],
    }),
  ],
};

export default meta;
type Story = StoryObj<AvatarGroup>;

interface Person {
  name: string;
  description: string;
  initials: string;
  src?: string;
}

/** The five members on show. Real GitHub handles, described only by handle. */
const SHOWN: Person[] = [
  {
    name: 'shadcn',
    description: '@shadcn on GitHub',
    initials: 'SC',
    src: 'https://github.com/shadcn.png',
  },
  {
    name: 'Lee Robinson',
    description: '@leerob on GitHub',
    initials: 'LR',
    src: 'https://github.com/leerob.png',
  },
  {
    name: 'Evil Rabbit',
    description: '@evilrabbit on GitHub',
    initials: 'ER',
    src: 'https://github.com/evilrabbit.png',
  },
  {
    name: 'Max Leiter',
    description: '@maxleiter on GitHub',
    initials: 'ML',
    src: 'https://github.com/maxleiter.png',
  },
  {
    name: 'Guillermo Rauch',
    description: '@rauchg on GitHub',
    initials: 'GR',
    src: 'https://github.com/rauchg.png',
  },
];

/** The people left out: fictional, initials only. */
const HIDDEN: Person[] = [
  'Ana Souza',
  'Bruno Lima',
  'Carla Dias',
  'Diego Rocha',
  'Elisa Prado',
  'Felipe Moura',
  'Gabriela Nunes',
  'Hugo Teixeira',
  'Isabela Costa',
  'João Pires',
  'Karina Alves',
  'Lucas Barros',
  'Marina Freitas',
  'Nina Castro',
  'Otávio Reis',
  'Paula Mendes',
  'Rafael Gomes',
  'Sofia Ribeiro',
  'Tiago Martins',
  'Vera Lopes',
].map((name) => ({
  name,
  description: 'Speaker',
  initials: name
    .split(' ')
    .map((p) => p[0])
    .join(''),
}));

const EVERYONE = [...SHOWN, ...HIDDEN];

const SPARKLES = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>`;

const ARROW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>`;

const personAvatar = (size: string) => `
  <gr-avatar size="${size}">
    @if (person.src) { <gr-avatar-image [src]="person.src" alt="" /> }
    <gr-avatar-fallback [seed]="person.name">{{ person.initials }}</gr-avatar-fallback>
  </gr-avatar>`;

/** A group member at the size chosen in the workbench; `photos` off shows
 *  the colored initials. */
const memberAvatar = `
  <gr-avatar [size]="size ?? 'default'">
    @if (photos !== false && person.src) { <gr-avatar-image [src]="person.src" alt="" /> }
    <gr-avatar-fallback [seed]="person.name">{{ person.initials }}</gr-avatar-fallback>
  </gr-avatar>`;

/** Filter demo: a member toggles (aria-pressed); a selected one stays in front. */
const filterAttrs = `
    [attr.aria-pressed]="filter ? selected().includes(person.name) : null"
    (click)="filter && toggle(person.name)"`;

interface WorkbenchArgs {
  animated?: boolean;
  count?: number;
  overflow?: AvatarGroupOverflow;
  cap?: number;
  locale?: string;
  layout?: 'desktop' | 'mobile';
  trailing?: 'count' | 'icon' | 'arrow' | 'none';
  opens?: 'command' | 'hover-card' | 'none';
  hoverCards?: boolean;
  media?: 'image' | 'icon' | 'none';
  size?: 'sm' | 'default' | 'lg';
  filter?: boolean;
  photos?: boolean;
}

/*
 * Two buttons instead of an @if inside one: a control-flow block inside the
 * button counts as projected content and would hide the default (+N / icon).
 */
const actionAttrs = `
    gr-avatar-group-action
    [count]="count ?? hidden.length"
    [overflow]="trailing === 'icon' ? 'icon' : (overflow ?? 'auto')"
    [cap]="cap"
    [locale]="locale"`;
const action = `
  @if (trailing === 'arrow') {
    <button ${actionAttrs} TRIGGER>${ARROW}</button>
  } @else {
    <button ${actionAttrs} TRIGGER></button>
  }`;

const desktop = `
  <div class="flex flex-col items-center gap-4">
  <gr-avatar-group aria-label="Speakers" [animated]="animated !== false">
    @for (person of shown; track person.name) {
      @if (hoverCards !== false) {
        <gr-hover-card>
          <button
            gr-avatar-group-item
            [attr.aria-label]="person.name"
            [grHoverCardTriggerFor]="card"
            [showDelay]="100"
            [hideDelay]="100"
            ${filterAttrs}
          >
            ${memberAvatar}
          </button>
          <ng-template #card brnHoverCardContent>
            <gr-hover-card-content class="w-72">
              <gr-item size="sm" class="p-0">
                <gr-item-content>
                  <gr-item-title>{{ person.name }}</gr-item-title>
                  <gr-item-description>{{ person.description }}</gr-item-description>
                </gr-item-content>
                @if ((media ?? 'image') === 'image') {
                  <gr-item-media variant="avatar">${personAvatar('lg')}</gr-item-media>
                }
                @if (media === 'icon') {
                  <gr-featured-icon size="sm">${SPARKLES}</gr-featured-icon>
                }
              </gr-item>
            </gr-hover-card-content>
          </ng-template>
        </gr-hover-card>
      } @else if (filter) {
        <button gr-avatar-group-item [attr.aria-label]="person.name" ${filterAttrs}>
          ${memberAvatar}
        </button>
      } @else {
        ${memberAvatar}
      }
    }
    @if ((trailing ?? 'count') !== 'none') {
      @if ((opens ?? 'command') === 'command') {
        <gr-popover align="start">
          ${action.replaceAll('TRIGGER', 'grPopoverTrigger')}
          <ng-template brnPopoverContent>
            <gr-popover-content class="w-72 p-0">
              <gr-command>
                <gr-command-input placeholder="Search people" />
                <gr-command-list>
                  <gr-command-empty>No one found.</gr-command-empty>
                  <gr-command-group>
                    @for (person of everyone; track person.name) {
                      <gr-command-item [value]="person.name">
                        ${personAvatar('sm')}
                        <span>{{ person.name }}</span>
                      </gr-command-item>
                    }
                  </gr-command-group>
                </gr-command-list>
              </gr-command>
            </gr-popover-content>
          </ng-template>
        </gr-popover>
      } @else if (opens === 'hover-card') {
        <gr-hover-card>
          ${action.replaceAll('TRIGGER', '[grHoverCardTriggerFor]="browse"')}
          <ng-template #browse brnHoverCardContent>
            <gr-hover-card-content class="w-72">
              <gr-item size="sm" class="p-0">
                <gr-item-content>
                  <gr-item-title>Browse all</gr-item-title>
                  <gr-item-description>{{ everyone.length }} speakers</gr-item-description>
                </gr-item-content>
              </gr-item>
            </gr-hover-card-content>
          </ng-template>
        </gr-hover-card>
      } @else {
        ${action.replaceAll('TRIGGER', '')}
      }
    }
  </gr-avatar-group>
  @if (filter) {
    <p class="text-sm text-muted-foreground" aria-live="polite">
      {{ selected().length ? 'Showing tasks of ' + selected().join(', ') : 'Showing everyone' }}
    </p>
  }
  </div>`;

const mobile = `
  <gr-drawer direction="bottom">
    <button
      gr-drawer-trigger
      type="button"
      [attr.aria-label]="'See all ' + everyone.length + ' speakers'"
      class="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <gr-avatar-group aria-hidden="true" [animated]="false">
        @for (person of shown; track person.name) {
          ${memberAvatar}
        }
        <gr-avatar-group-count
          [count]="count ?? hidden.length"
          [overflow]="overflow ?? 'auto'"
          [cap]="cap"
          [locale]="locale"
        />
      </gr-avatar-group>
    </button>
    <ng-template brnDrawerContent>
    <gr-drawer-content class="max-h-[80vh]">
      <gr-drawer-header>
        <h2 gr-drawer-title>Speakers</h2>
        <p gr-drawer-description>{{ everyone.length }} people</p>
      </gr-drawer-header>
      <div class="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
        @for (person of everyone; track person.name) {
          <gr-item size="sm">
            <gr-item-media variant="avatar">${personAvatar('default')}</gr-item-media>
            <gr-item-content>
              <gr-item-title>{{ person.name }}</gr-item-title>
              <gr-item-description>{{ person.description }}</gr-item-description>
            </gr-item-content>
          </gr-item>
        }
      </div>
    </gr-drawer-content>
    </ng-template>
  </gr-drawer>`;

/** Fresh selection per render, for the filter demo. */
const filterState = () => {
  const selected = signal<string[]>([]);
  return {
    selected,
    toggle: (name: string) =>
      selected.update((s) =>
        s.includes(name) ? s.filter((n) => n !== name) : [...s, name],
      ),
  };
};

const data = {
  shown: SHOWN,
  hidden: HIDDEN,
  everyone: EVERYONE,
  sparkles: SPARKLES,
  arrow: ARROW,
};

/**
 * Workbench: every option of the group. `size`, `filter`, `photos`,
 * `layout`, `trailing`, `opens`, `hoverCards` and `media` are composition
 * demos, not component inputs.
 */
export const Workbench: StoryObj<WorkbenchArgs> = {
  args: {
    animated: true,
    count: HIDDEN.length,
    overflow: 'auto',
    cap: 99,
    layout: 'desktop',
    trailing: 'count',
    opens: 'command',
    hoverCards: true,
    media: 'image',
    size: 'default',
    filter: false,
    photos: true,
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'default', 'lg'] },
    overflow: { control: 'inline-radio', options: ['auto', 'cap', 'icon'] },
    layout: { control: 'inline-radio', options: ['desktop', 'mobile'] },
    trailing: {
      control: 'inline-radio',
      options: ['count', 'icon', 'arrow', 'none'],
    },
    opens: {
      control: 'inline-radio',
      options: ['command', 'hover-card', 'none'],
    },
    media: { control: 'inline-radio', options: ['image', 'icon', 'none'] },
  },
  render: (args) => ({
    props: { ...args, ...data, ...filterState() },
    template: `@if (layout === 'mobile') { ${mobile} } @else { ${desktop} }`,
  }),
};

/** The overflow rule: circle, pill, compact, cap, icon, and custom content. */
export const Overflow: Story = {
  render: () => ({
    props: {
      ...data,
      cases: [
        { count: 8, overflow: 'auto' },
        { count: 328, overflow: 'auto' },
        { count: 12345, overflow: 'auto', locale: 'en' },
        { count: 150, overflow: 'cap' },
        { count: 328, overflow: 'icon' },
      ],
    },
    template: `
      <div class="flex flex-col items-start gap-4">
        @for (c of cases; track $index) {
          <gr-avatar-group aria-label="Speakers">
            @for (person of shown.slice(0, 3); track person.name) {
              ${personAvatar('default')}
            }
            <button gr-avatar-group-action [count]="c.count" [overflow]="c.overflow" [locale]="c.locale"></button>
          </gr-avatar-group>
        }
        <gr-avatar-group aria-label="Speakers">
          @for (person of shown.slice(0, 3); track person.name) {
            ${personAvatar('default')}
          }
          <button gr-avatar-group-action [count]="180">${ARROW}</button>
        </gr-avatar-group>
      </div>`,
  }),
};

/** No lift: `[animated]="false"`. */
export const Static: Story = {
  render: () => ({
    props: {
      ...data,
      animated: false,
      hoverCards: true,
      media: 'image',
      trailing: 'count',
      opens: 'command',
    },
    template: desktop,
  }),
};

/** Mobile: one button for the whole group, opening a bottom sheet. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => ({
    props: { ...data },
    template: mobile,
  }),
};
