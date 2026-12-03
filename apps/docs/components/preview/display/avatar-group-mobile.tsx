'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from '@gremorie/rx-display';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@gremorie/rx-overlays';

const people = [
  { name: 'Ana Souza', role: 'Product designer' },
  { name: 'Bruno Lima', role: 'Engineer' },
  { name: 'Carla Dias', role: 'Engineer' },
  { name: 'Diego Rocha', role: 'Product manager' },
  { name: 'Elisa Prado', role: 'Researcher' },
  { name: 'Felipe Moura', role: 'Engineer' },
  { name: 'Gabriela Nunes', role: 'Designer' },
];

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

export function AvatarGroupMobilePreview() {
  const shown = people.slice(0, 3);
  return (
    <Drawer>
      {/* The whole group is one button: nothing inside it is focusable. */}
      <DrawerTrigger asChild>
        <button
          type="button"
          aria-label={`See all ${people.length} people`}
          className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <AvatarGroup aria-hidden="true" animated={false}>
            {shown.map((person) => (
              <Avatar key={person.name}>
                <AvatarFallback>{initials(person.name)}</AvatarFallback>
              </Avatar>
            ))}
            <AvatarGroupCount count={people.length - shown.length} />
          </AvatarGroup>
        </button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Team</DrawerTitle>
          <DrawerDescription>{people.length} people</DrawerDescription>
        </DrawerHeader>
        <div className="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
          {people.map((person) => (
            <Item key={person.name} size="sm">
              <ItemMedia variant="avatar">
                <Avatar>
                  <AvatarFallback>{initials(person.name)}</AvatarFallback>
                </Avatar>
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
  );
}
