import type { Meta, StoryObj } from '@storybook/react';
import { ArrowUpRightIcon, SparklesIcon } from 'lucide-react';
import * as React from 'react';

import {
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
  HoverCardTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@gremorie/rx-overlays';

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
 * # AvatarGroup
 *
 * An overlapping row of people. Members lift in front of the group on hover,
 * focus or while their overlay is open. The trailing `AvatarGroupAction` is a
 * real button that shows the people left out (`+8`, `+328` in a pill, `99+`,
 * or an ellipsis) and opens whatever you compose around it.
 *
 * ## Anatomy
 *
 * ```text
 * AvatarGroup             role=group, needs aria-label; data-animated
 * ├─ Avatar               not focusable
 * ├─ AvatarGroupItem      focusable button or link, needs a name; hover card trigger
 * │  └─ Avatar
 * ├─ AvatarGroupAction    trailing button: +N, pill, 99+ or icon
 * └─ AvatarGroupCount     static chip, for a group that is one trigger (mobile)
 * ```
 *
 * Overlays come from `@gremorie/rx-overlays` and are composed with `asChild`;
 * the display package does not depend on them.
 */
const meta = {
  title: 'Layout & display/Display/AvatarGroup',
  component: AvatarGroup,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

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

type Media = 'image' | 'icon' | 'none';

/** A person's avatar; `photo={false}` shows the colored initials. */
function PersonAvatar({
  person,
  size,
  photo = true,
}: {
  person: Person;
  size?: 'sm' | 'default' | 'lg';
  photo?: boolean;
}) {
  return (
    <Avatar size={size}>
      {photo && person.src ? <AvatarImage src={person.src} alt="" /> : null}
      <AvatarFallback seed={person.name}>{person.initials}</AvatarFallback>
    </Avatar>
  );
}

/** Hover card body: title and description, optional media on the right. */
function PersonCard({ person, media }: { person: Person; media: Media }) {
  return (
    <HoverCardContent className="w-72">
      <Item size="sm" className="p-0">
        <ItemContent>
          <ItemTitle>{person.name}</ItemTitle>
          <ItemDescription>{person.description}</ItemDescription>
        </ItemContent>
        {media === 'image' ? (
          <ItemMedia variant="avatar">
            <PersonAvatar person={person} size="lg" />
          </ItemMedia>
        ) : null}
        {media === 'icon' ? (
          <FeaturedIcon icon={SparklesIcon} size="sm" />
        ) : null}
      </Item>
    </HoverCardContent>
  );
}

/** Searchable list of everyone, for the popover. */
function PeopleCommand() {
  return (
    <Command>
      <CommandInput placeholder="Search people" />
      <CommandList>
        <CommandEmpty>No one found.</CommandEmpty>
        <CommandGroup heading={`${EVERYONE.length} people`}>
          {EVERYONE.map((person) => (
            <CommandItem key={person.name} value={person.name}>
              <PersonAvatar person={person} size="sm" />
              <span>{person.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}

/** Plain list of everyone, for the mobile bottom sheet. */
function PeopleList() {
  return (
    <div className="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
      {EVERYONE.map((person) => (
        <Item key={person.name} size="sm">
          <ItemMedia variant="avatar">
            <PersonAvatar person={person} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{person.name}</ItemTitle>
            <ItemDescription>{person.description}</ItemDescription>
          </ItemContent>
        </Item>
      ))}
    </div>
  );
}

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
  media?: Media;
  size?: 'sm' | 'default' | 'lg';
  filter?: boolean;
  photos?: boolean;
}

function Trailing(args: WorkbenchArgs) {
  const { trailing = 'count', opens = 'command', count = HIDDEN.length } = args;
  if (trailing === 'none') return null;
  const action = (
    <AvatarGroupAction
      count={count}
      overflow={trailing === 'icon' ? 'icon' : args.overflow}
      cap={args.cap}
      locale={args.locale}
    >
      {trailing === 'arrow' ? (
        <ArrowUpRightIcon aria-hidden="true" />
      ) : undefined}
    </AvatarGroupAction>
  );
  if (opens === 'command') {
    return (
      <Popover>
        <PopoverTrigger asChild>{action}</PopoverTrigger>
        <PopoverContent className="w-72 p-0" align="start">
          <PeopleCommand />
        </PopoverContent>
      </Popover>
    );
  }
  if (opens === 'hover-card') {
    return (
      <HoverCard>
        <HoverCardTrigger asChild>{action}</HoverCardTrigger>
        <HoverCardContent className="w-72">
          <Item size="sm" className="p-0">
            <ItemContent>
              <ItemTitle>Browse all</ItemTitle>
              <ItemDescription>{EVERYONE.length} speakers</ItemDescription>
            </ItemContent>
          </Item>
        </HoverCardContent>
      </HoverCard>
    );
  }
  return action;
}

function DesktopGroup(args: WorkbenchArgs) {
  const { hoverCards = true, media = 'image', size, filter = false } = args;
  // Filter demo: each member toggles; a selected one stays in front.
  const [selected, setSelected] = React.useState<string[]>([]);
  const toggle = (name: string) =>
    setSelected((s) =>
      s.includes(name) ? s.filter((n) => n !== name) : [...s, name],
    );
  const item = (person: Person) => (
    <AvatarGroupItem
      aria-label={person.name}
      aria-pressed={filter ? selected.includes(person.name) : undefined}
      onClick={filter ? () => toggle(person.name) : undefined}
    >
      <PersonAvatar person={person} size={size} photo={args.photos !== false} />
    </AvatarGroupItem>
  );
  return (
    <div className="flex flex-col items-center gap-4">
      <AvatarGroup aria-label="Speakers" animated={args.animated}>
        {SHOWN.map((person) =>
          hoverCards ? (
            <HoverCard key={person.name} openDelay={100} closeDelay={100}>
              <HoverCardTrigger asChild>{item(person)}</HoverCardTrigger>
              <PersonCard person={person} media={media} />
            </HoverCard>
          ) : filter ? (
            <React.Fragment key={person.name}>{item(person)}</React.Fragment>
          ) : (
            <PersonAvatar
              key={person.name}
              person={person}
              size={size}
              photo={args.photos !== false}
            />
          ),
        )}
        <Trailing {...args} />
      </AvatarGroup>
      {filter ? (
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {selected.length
            ? `Showing tasks of ${selected.join(', ')}`
            : 'Showing everyone'}
        </p>
      ) : null}
    </div>
  );
}

/** Mobile: the whole group is one button that opens a bottom sheet. */
function MobileGroup(args: WorkbenchArgs) {
  const count = args.count ?? HIDDEN.length;
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button
          type="button"
          aria-label={`See all ${EVERYONE.length} speakers`}
          className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <AvatarGroup aria-hidden="true" animated={false}>
            {SHOWN.map((person) => (
              <PersonAvatar
                key={person.name}
                person={person}
                size={args.size}
                photo={args.photos !== false}
              />
            ))}
            <AvatarGroupCount
              count={count}
              overflow={args.overflow}
              cap={args.cap}
              locale={args.locale}
            />
          </AvatarGroup>
        </button>
      </DrawerTrigger>
      <DrawerContent className="max-h-[80vh]">
        <DrawerHeader>
          <DrawerTitle>Speakers</DrawerTitle>
          <DrawerDescription>{EVERYONE.length} people</DrawerDescription>
        </DrawerHeader>
        <PeopleList />
      </DrawerContent>
    </Drawer>
  );
}

/**
 * Workbench: every option of the group. `size`, `filter`, `photos`, `layout`,
 * `trailing`, `opens`, `hoverCards` and `media` are composition demos, not
 * component props.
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
  render: (args) =>
    args.layout === 'mobile' ? (
      <MobileGroup {...args} />
    ) : (
      <DesktopGroup {...args} />
    ),
};

/** The overflow rule: circle, pill, compact, cap, icon, and custom content. */
export const Overflow: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-4">
      {(
        [
          { count: 8 },
          { count: 328 },
          { count: 12345, locale: 'en' },
          { count: 150, overflow: 'cap' },
          { count: 328, overflow: 'icon' },
        ] as {
          count: number;
          overflow?: AvatarGroupOverflow;
          locale?: string;
        }[]
      ).map((props) => (
        <AvatarGroup
          key={`${props.count}-${props.overflow}`}
          aria-label="Speakers"
        >
          {SHOWN.slice(0, 3).map((person) => (
            <PersonAvatar key={person.name} person={person} />
          ))}
          <AvatarGroupAction {...props} />
        </AvatarGroup>
      ))}
      <AvatarGroup aria-label="Speakers">
        {SHOWN.slice(0, 3).map((person) => (
          <PersonAvatar key={person.name} person={person} />
        ))}
        <AvatarGroupAction count={180}>
          <ArrowUpRightIcon aria-hidden="true" />
        </AvatarGroupAction>
      </AvatarGroup>
    </div>
  ),
};

/** No lift: `animated={false}`. */
export const Static: Story = {
  render: () => <DesktopGroup animated={false} />,
};

/** Mobile: one button for the whole group, opening a bottom sheet. */
export const Mobile: Story = {
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  render: () => <MobileGroup />,
};
