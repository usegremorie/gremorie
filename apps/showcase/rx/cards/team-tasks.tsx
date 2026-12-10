import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
  AvatarGroupCount,
  AvatarGroupItem,
  AvatarImage,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FeaturedIcon,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@gremorie/rx-display';
import { Button, Checkbox } from '@gremorie/rx-forms';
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
import {
  ClipboardListIcon,
  CodeIcon,
  PenToolIcon,
  ServerIcon,
  TypeIcon,
  UserPlusIcon,
  type LucideIcon,
} from 'lucide-react';
import { useState } from 'react';

import {
  type Person,
  people,
  photo,
  shown,
  tasks,
  totalTasks,
} from './team-tasks.data';

const byId = (id: string): Person => {
  const person = people.find((p) => p.id === id);
  if (!person) throw new Error(`Unknown teammate: ${id}`);
  return person;
};

const roleIcon: Record<Person['kind'], LucideIcon> = {
  design: PenToolIcon,
  code: CodeIcon,
  product: ClipboardListIcon,
  backend: ServerIcon,
  content: TypeIcon,
};

function PersonAvatar({
  id,
  size,
}: {
  id: string;
  size?: 'sm' | 'default' | 'lg';
}) {
  const person = byId(id);
  return (
    <Avatar size={size} className="bg-muted">
      {person.photo && <AvatarImage src={photo(person.photo)} alt="" />}
      <AvatarFallback>{person.initials}</AvatarFallback>
    </Avatar>
  );
}

/**
 * Showcase card: a project's tasks filtered by teammate. Shows every part of
 * the AvatarGroup: photos and initials, a hover card per member, members as
 * filter toggles (the selected one stays in front), the +N count opening a
 * searchable list, and on phones the whole group as one button that opens a
 * bottom sheet.
 */
export function TeamTasks() {
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(
    () => new Set(tasks.filter((t) => t.done).map((t) => t.id)),
  );
  const visible = selected
    ? tasks.filter((t) => t.assignee === selected)
    : tasks;
  const hidden = people.length - shown.length;
  const selectedName = people.find((p) => p.id === selected)?.name;

  const toggleDone = (id: string, checked: boolean) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Website redesign</CardTitle>
        <CardDescription>
          {totalTasks} tasks · {tasks.length - done.size} open
        </CardDescription>
        <CardAction>
          <Button variant="outline" size="sm">
            <UserPlusIcon />
            Invite
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          {/* Desktop: members are filter toggles with a hover card. */}
          <AvatarGroup
            aria-label="Filter by teammate"
            className="max-sm:hidden"
          >
            {shown.map((id) => {
              const person = byId(id);
              const Icon = roleIcon[person.kind];
              return (
                <HoverCard key={id} openDelay={150} closeDelay={100}>
                  <HoverCardTrigger asChild>
                    <AvatarGroupItem
                      aria-label={person.name}
                      aria-pressed={selected === id}
                      onClick={() => setSelected(selected === id ? null : id)}
                    >
                      <PersonAvatar id={id} />
                    </AvatarGroupItem>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-64">
                    <Item size="sm" className="p-0">
                      <ItemContent>
                        <ItemTitle>{person.name}</ItemTitle>
                        <ItemDescription>{person.role}</ItemDescription>
                      </ItemContent>
                      <FeaturedIcon size="sm" color="gray">
                        <Icon />
                      </FeaturedIcon>
                    </Item>
                  </HoverCardContent>
                </HoverCard>
              );
            })}
            <Popover>
              <PopoverTrigger asChild>
                <AvatarGroupAction count={hidden} />
              </PopoverTrigger>
              <PopoverContent className="w-64 p-0" align="start">
                <Command>
                  <CommandInput placeholder="Search people" />
                  <CommandList>
                    <CommandEmpty>No one found.</CommandEmpty>
                    <CommandGroup heading={`${people.length} people`}>
                      {people.map((person) => (
                        <CommandItem key={person.id} value={person.name}>
                          <PersonAvatar id={person.id} size="sm" />
                          <span className="flex-1 truncate">{person.name}</span>
                          <span className="text-muted-foreground text-xs">
                            {person.role}
                          </span>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </AvatarGroup>

          {/* Phones: the whole group is one button that opens a bottom sheet. */}
          <Drawer>
            <DrawerTrigger asChild>
              <button
                type="button"
                aria-label={`See all ${people.length} people`}
                className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:hidden"
              >
                <AvatarGroup aria-hidden="true" animated={false}>
                  {shown.map((id) => (
                    <PersonAvatar key={id} id={id} />
                  ))}
                  <AvatarGroupCount count={hidden} />
                </AvatarGroup>
              </button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Website redesign</DrawerTitle>
                <DrawerDescription>{people.length} people</DrawerDescription>
              </DrawerHeader>
              <div className="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
                {people.map((person) => (
                  <Item key={person.id} size="sm">
                    <ItemMedia variant="avatar">
                      <PersonAvatar id={person.id} />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{person.name}</ItemTitle>
                      <ItemDescription>{person.role}</ItemDescription>
                    </ItemContent>
                  </Item>
                ))}
              </div>
            </DrawerContent>
          </Drawer>

          <p
            className="truncate text-muted-foreground text-xs"
            aria-live="polite"
          >
            {selectedName ? `${selectedName}'s tasks` : 'Everyone'}
          </p>
        </div>

        <ul className="flex flex-col divide-y divide-border" aria-label="Tasks">
          {visible.map((task) => {
            const isDone = done.has(task.id);
            return (
              <li key={task.id} className="flex items-center gap-3 py-2.5">
                <Checkbox
                  id={`team-task-${task.id}`}
                  checked={isDone}
                  onCheckedChange={(v) => toggleDone(task.id, v === true)}
                />
                <label
                  htmlFor={`team-task-${task.id}`}
                  className={
                    isDone
                      ? 'flex-1 truncate text-muted-foreground text-sm line-through'
                      : 'flex-1 truncate text-sm'
                  }
                >
                  {task.title}
                </label>
                <PersonAvatar id={task.assignee} size="sm" />
                <span className="w-12 text-right text-muted-foreground text-xs tabular-nums">
                  {task.due}
                </span>
              </li>
            );
          })}
          {visible.length === 0 && (
            <li className="py-6 text-center text-muted-foreground text-sm">
              No tasks for {selectedName}.
            </li>
          )}
        </ul>
      </CardContent>
    </Card>
  );
}
