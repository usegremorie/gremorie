'use client';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
} from '@gremorie/rx-display';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@gremorie/rx-overlays';

const people = [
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
];

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('');

export function AvatarGroupCommandPreview() {
  const shown = people.slice(0, 3);
  return (
    <AvatarGroup aria-label="Assignees">
      {shown.map((name) => (
        <Avatar key={name}>
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
      ))}
      <Popover>
        <PopoverTrigger asChild>
          <AvatarGroupAction count={people.length - shown.length} />
        </PopoverTrigger>
        <PopoverContent className="w-64 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search people" />
            <CommandList>
              <CommandEmpty>No one found.</CommandEmpty>
              <CommandGroup heading={`${people.length} people`}>
                {people.map((name) => (
                  <CommandItem key={name} value={name}>
                    <Avatar size="sm">
                      <AvatarFallback>{initials(name)}</AvatarFallback>
                    </Avatar>
                    <span>{name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </AvatarGroup>
  );
}
